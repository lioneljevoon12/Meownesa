'use client';

/**
 * Galat di kerangka paling luar (layout akar). Ia menggantikan seluruh dokumen, jadi harus membawa <html> dan
 * <body> sendiri dan tidak boleh bergantung pada gaya atau komponen aplikasi yang mungkin ikut rusak.
 */
export default function GalatGlobal({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#FBF6F1', color: '#2B1220' }}>
        <main style={{ maxWidth: 480, margin: '0 auto', padding: '20vh 24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>Situs sedang bermasalah</h1>
          <p style={{ margin: '0 0 24px', color: '#543647' }}>Terjadi gangguan tak terduga. Coba muat ulang sebentar lagi.</p>
          <button type="button" onClick={reset} style={{ background: '#B3184F', color: '#fff', border: 0, borderRadius: 12, padding: '10px 18px', fontWeight: 700, cursor: 'pointer' }}>
            Coba lagi
          </button>
        </main>
      </body>
    </html>
  );
}
