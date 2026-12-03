import { redirect } from 'next/navigation';

// Peta sekarang menjadi tampilan kedua halaman Informasi Kucing (seperti di prototipe).
export default function HalamanPeta() {
  redirect('/kucing?view=map');
}
