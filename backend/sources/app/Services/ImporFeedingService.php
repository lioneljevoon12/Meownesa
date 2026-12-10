<?php

namespace App\Services;

use App\Models\Kucing;
use App\Models\Lokasi;
use App\Models\PemberianMakan;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Ramsey\Uuid\Uuid;

/**
 * Impor catatan pemberian makan dari CSV (dev-backend-19), mis. riwayat presensi dari spreadsheet Jaga Satwa
 * (ekspor sheet ke CSV lebih dulu).
 *
 * Kolom (judul tidak peka huruf besar/kecil): `tanggal` (YYYY-MM-DD, DD/MM/YYYY, atau DD-MM-YYYY), `status`
 * (Tuntas/Belum/Terjadwal; Done=Tuntas, Not yet=Belum), `lokasi` (nama lokasi) dan/atau `kode_kucing`, opsional
 * `kampus` (untuk nama lokasi yang sama di dua kampus) dan `catatan`.
 *
 * - AMAN DIULANG: tiap baris memakai UUID deterministik dari (tanggal, lokasi, kucing), jadi mengunggah berkas yang
 *   sama dua kali tidak membuat data ganda (baris itu dilaporkan `sudah_ada`).
 * - Hasil per baris (nomor baris asli di berkas), tiap baris diproses mandiri: yang salah tidak menggagalkan yang lain.
 * - `simulasi` = periksa saja tanpa menyimpan, untuk melihat masalah sebelum impor sungguhan.
 * - Data historis diperbolehkan untuk kucing yang sudah tidak di kampus (almarhum/hilang), karena yang diimpor adalah
 *   catatan masa lalu; aturan tanggal dan duplikat tetap berlaku.
 */
class ImporFeedingService
{
    public const MAKS_BARIS = 2000;

    /** UUID namespace tetap untuk turunan UUID baris impor (jangan diubah: mengubahnya memutus idempotensi). */
    private const NAMESPACE_UUID = '6f4c1a52-3d0b-4c8e-9b5a-7e21c5a0d9f3';

    private const ALIAS_STATUS = ['tuntas' => 'Tuntas', 'done' => 'Tuntas', 'sudah' => 'Tuntas', 'belum' => 'Belum', 'not yet' => 'Belum', 'notyet' => 'Belum', 'terjadwal' => 'Terjadwal'];

    public function __construct(private readonly FeedingService $feeding)
    {
    }

    /**
     * @return array{ringkasan: array<string, int>, hasil: array<int, array<string, mixed>>}
     *
     * @throws ValidationException bila berkas tidak terbaca, judul kolom kurang, atau barisnya terlalu banyak
     */
    public function proses(string $path, bool $simulasi, User $admin): array
    {
        [$judul, $baris] = $this->baca($path);

        $lokasi = Lokasi::with('kampus')->get();
        $hasil = [];
        $ringkasan = ['dibuat' => 0, 'sudah_ada' => 0, 'ditolak' => 0, 'valid' => 0];
        $terlihat = [];

        foreach ($baris as $nomor => $sel) {
            $item = ['baris' => $nomor];
            $galat = [];

            $data = $this->petakan($judul, $sel, $lokasi, $galat);

            if (! $galat) {
                $kunci = $data['tanggal'].'|'.$data['id_lokasi'].'|'.($data['id_kucing'] ?? '-');
                if (isset($terlihat[$kunci])) {
                    $galat['tanggal'] = ["Baris ganda dalam berkas (sama dengan baris {$terlihat[$kunci]})."];
                } else {
                    $terlihat[$kunci] = $nomor;
                    $data['client_uuid'] = Uuid::uuid5(self::NAMESPACE_UUID, 'impor-feeding|'.$kunci)->toString();

                    $v = Validator::make($data, $this->feeding->aturan());
                    if ($v->fails()) {
                        $galat = $v->errors()->toArray();
                    } else {
                        foreach ($this->feeding->periksa($data, null, ['tanggal', 'duplikat']) as $field => $pesan) {
                            $galat[$field] = [$pesan];
                        }
                    }
                }
            }

            if (! $galat && $simulasi) {
                // Baris yang pernah diimpor (UUID turunan sama) akan dilewati saat impor sungguhan, jadi simulasi melaporkannya sama.
                $item['status'] = PemberianMakan::where('client_uuid', $data['client_uuid'])->exists() ? 'sudah_ada' : 'valid';
            } elseif (! $galat) {
                try {
                    [$catatan, $dibuat] = $this->feeding->simpan($data + ['id_user' => $admin->id_user]);
                    $item += ['status' => $dibuat ? 'dibuat' : 'sudah_ada', 'id_pemberian' => $catatan->id_pemberian];
                } catch (ValidationException $e) {
                    $galat = $e->errors();
                }
            }

            if ($galat) {
                $item += ['status' => 'ditolak', 'errors' => $galat];
            }

            $ringkasan[$item['status']]++;
            $hasil[] = $item;
        }

        return ['ringkasan' => $ringkasan, 'hasil' => $hasil];
    }

    /**
     * Baca CSV: deteksi pemisah (; , atau tab) dari baris judul, ubah sandi bukan UTF-8 (Excel lama memakai Windows-1252).
     *
     * @return array{0: array<int, string>, 1: array<int, array<int, string>>} [judul, baris[nomorBaris => sel]]
     */
    private function baca(string $path): array
    {
        $isi = (string) file_get_contents($path);
        $isi = ltrim($isi, "\xEF\xBB\xBF");
        if (! mb_check_encoding($isi, 'UTF-8')) {
            $isi = mb_convert_encoding($isi, 'UTF-8', 'Windows-1252');
        }

        $baris = preg_split('/\r\n|\n|\r/', $isi) ?: [];
        $judulMentah = $baris[0] ?? '';
        $pemisah = collect([';' => substr_count($judulMentah, ';'), ',' => substr_count($judulMentah, ','), "\t" => substr_count($judulMentah, "\t")])->sortDesc()->keys()->first();

        $judul = array_map(fn ($j) => mb_strtolower(trim((string) $j)), str_getcsv($judulMentah, $pemisah, '"', ''));

        $perlu = ['tanggal', 'status'];
        foreach ($perlu as $kolom) {
            if (! in_array($kolom, $judul, true)) {
                $this->gagal("Judul kolom \"{$kolom}\" tidak ditemukan. Kolom wajib: tanggal, status, dan lokasi dan/atau kode_kucing.");
            }
        }
        if (! in_array('lokasi', $judul, true) && ! in_array('kode_kucing', $judul, true)) {
            $this->gagal('Berkas harus punya kolom lokasi dan/atau kode_kucing.');
        }

        $data = [];
        foreach (array_slice($baris, 1, null, true) as $i => $teks) {
            if (trim($teks) === '' || trim(str_replace($pemisah, '', $teks)) === '') {
                continue;   // baris kosong
            }
            $data[$i + 1] = str_getcsv($teks, $pemisah, '"', '');   // nomor baris asli berkas (judul = baris 1)
        }

        if (count($data) > self::MAKS_BARIS) {
            $this->gagal('Maksimal '.self::MAKS_BARIS.' baris data per berkas (berkas ini '.count($data).'). Pecah menjadi beberapa berkas.');
        }
        if ($data === []) {
            $this->gagal('Berkas tidak berisi baris data.');
        }

        return [$judul, $data];
    }

    /**
     * Petakan satu baris ke data feeding; galat ditulis ke $galat (per field).
     *
     * @param  array<int, string>  $judul
     * @param  array<int, string>  $sel
     * @param  array<string, array<int, string>>  $galat
     * @return array<string, mixed>
     */
    private function petakan(array $judul, array $sel, $lokasi, array &$galat): array
    {
        $nilai = fn (string $kolom) => ($i = array_search($kolom, $judul, true)) !== false ? trim((string) ($sel[$i] ?? '')) : '';
        $data = ['id_kucing' => null, 'id_lokasi' => null, 'catatan' => $nilai('catatan') !== '' ? mb_substr($nilai('catatan'), 0, 1000) : null];

        $tanggal = $this->tanggal($nilai('tanggal'));
        if ($tanggal === null) {
            $galat['tanggal'] = ['Tanggal harus berformat YYYY-MM-DD, DD/MM/YYYY, atau DD-MM-YYYY.'];
        }
        $data['tanggal'] = $tanggal;

        $status = self::ALIAS_STATUS[mb_strtolower($nilai('status'))] ?? null;
        if ($status === null) {
            $galat['status_pemberian'] = ['Status harus salah satu dari: Tuntas, Belum, Terjadwal (juga Done / Not yet).'];
        }
        $data['status_pemberian'] = $status;

        if ($nilai('kode_kucing') !== '') {
            $k = Kucing::where('kode_kucing', strtoupper($nilai('kode_kucing')))->first();
            if (! $k) {
                $galat['id_kucing'] = ['Kode kucing "'.$nilai('kode_kucing').'" tidak ditemukan.'];
            } else {
                $data['id_kucing'] = $k->id_kucing;
                $data['id_lokasi'] = $k->id_lokasi;
            }
        }

        if ($nilai('lokasi') !== '') {
            $cocok = $lokasi->filter(fn (Lokasi $l) => mb_strtolower($l->nama_lokasi) === mb_strtolower($nilai('lokasi'))
                && ($nilai('kampus') === '' || str_contains(mb_strtolower($l->kampus->nama_kampus), mb_strtolower($nilai('kampus')))));

            if ($cocok->count() === 0) {
                $galat['id_lokasi'] = ['Lokasi "'.$nilai('lokasi').'" tidak ditemukan.'];
            } elseif ($cocok->count() > 1) {
                $galat['id_lokasi'] = ['Lokasi "'.$nilai('lokasi').'" ada di lebih dari satu kampus. Isi kolom kampus.'];
            } elseif ($data['id_lokasi'] !== null && $data['id_lokasi'] !== $cocok->first()->id_lokasi) {
                $galat['id_lokasi'] = ['Lokasi di berkas tidak sama dengan lokasi tetap kucing tersebut.'];
            } else {
                $data['id_lokasi'] = $cocok->first()->id_lokasi;
            }
        }

        if ($data['id_lokasi'] === null && ! isset($galat['id_lokasi']) && ! isset($galat['id_kucing'])) {
            $galat['id_lokasi'] = ['Isi lokasi atau kode_kucing.'];
        }

        return $data;
    }

    private function tanggal(string $teks): ?string
    {
        foreach (['Y-m-d', 'd/m/Y', 'd-m-Y'] as $format) {
            // DateTimeImmutable (bukan Carbon): tanggal ngawur mengembalikan false, bukan melempar galat.
            $t = \DateTimeImmutable::createFromFormat('!'.$format, $teks);
            if ($t !== false && $t->format($format) === $teks) {
                return $t->format('Y-m-d');
            }
        }

        return null;
    }

    private function gagal(string $pesan): never
    {
        throw ValidationException::withMessages(['berkas' => $pesan]);
    }
}
