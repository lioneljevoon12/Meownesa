import { Cat } from 'lucide-react';

interface Props {
  src: string | null | undefined;
  alt: string;
  className?: string;
  /** Foto di atas lipatan layar dimuat langsung. */
  prioritas?: boolean;
}

/**
 * Foto kucing dari backend (URL absolut). Memakai <img> biasa karena berkas disajikan
 * Laravel; bila foto belum ada, tampil kotak netral dengan ikon kucing.
 */
export function CatPhoto({ src, alt, className = '', prioritas = false }: Props) {
  if (!src) {
    return (
      <div role="img" aria-label={`${alt} (belum ada foto)`} className={`flex items-center justify-center bg-cream-dark text-ink-muted ${className}`}>
        <Cat size={32} strokeWidth={1.5} aria-hidden />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={prioritas ? 'eager' : 'lazy'}
      decoding="async"
      className={`bg-cream-dark object-cover ${className}`}
    />
  );
}
