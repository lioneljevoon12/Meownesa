'use client';

import { CircleAlert, CircleCheck, Eye, EyeOff, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

/** Gaya input bersama (prototipe: halaman login admin). */
export const kelasInput =
  'w-full rounded-xl border border-line bg-cream/30 py-2.5 text-xs text-ink transition placeholder:text-ink-muted/60 focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20 disabled:opacity-60';

interface MedanProps {
  label: string;
  ikon?: LucideIcon;
  galat?: string;
  petunjuk?: React.ReactNode;
  kanan?: React.ReactNode;
  children: (kelas: string, id: string) => React.ReactNode;
  id: string;
}

/** Label + input berikon + pesan galat di bawahnya. `children` menerima kelas input yang sudah disesuaikan. */
export function Medan({ label, ikon: Ikon, galat, petunjuk, kanan, children, id }: MedanProps) {
  const kelas = `${kelasInput} ${Ikon ? 'pl-10' : 'px-3.5'} pr-4 ${galat ? 'border-coral focus:border-coral focus:ring-coral/20' : ''}`;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="block text-xs font-bold text-ink">{label}</label>
        {kanan}
      </div>
      <div className="relative">
        {Ikon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-magenta">
            <Ikon className="h-4 w-4" aria-hidden />
          </span>
        )}
        {children(kelas, id)}
      </div>
      {galat ? (
        <p id={`${id}-galat`} role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat}</p>
      ) : (
        petunjuk && <p className="mt-1.5 text-[11px] text-ink-muted">{petunjuk}</p>
      )}
    </div>
  );
}

interface InputPasswordProps {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: 'current-password' | 'new-password';
  kelas: string;
  galat?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

/** Input password dengan tombol tampil/sembunyikan (prototipe). */
export function InputPassword({ id, value, onChange, autoComplete, kelas, galat, placeholder = '••••••••', disabled }: InputPasswordProps) {
  const [tampak, setTampak] = useState(false);

  return (
    <>
      <input
        id={id}
        type={tampak ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={255}
        aria-invalid={galat || undefined}
        aria-describedby={galat ? `${id}-galat` : undefined}
        className={`${kelas} pr-10`}
      />
      <button
        type="button"
        onClick={() => setTampak((t) => !t)}
        aria-label={tampak ? 'Sembunyikan password' : 'Tampilkan password'}
        aria-pressed={tampak}
        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-ink-muted hover:text-ink"
      >
        {tampak ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
      </button>
    </>
  );
}

export function KotakGalat({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-xl border border-coral/30 bg-coral/10 p-3 text-xs font-semibold text-coral">
      <CircleAlert className="mt-px h-4 w-4 flex-shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  );
}

export function KotakSukses({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
      <CircleCheck className="mt-px h-4 w-4 flex-shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  );
}

interface TombolProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  ikon?: LucideIcon;
  memuat?: boolean;
  varian?: 'utama' | 'garis' | 'bahaya';
}

const VARIAN = {
  utama: 'bg-magenta text-white shadow-md hover:bg-magenta-dark hover:shadow-lg',
  garis: 'border border-line bg-white text-ink hover:bg-cream',
  bahaya: 'border border-coral/40 bg-white text-coral hover:bg-coral-light',
};

export function Tombol({ ikon: Ikon, memuat, varian = 'utama', children, className = '', disabled, ...rest }: TombolProps) {
  return (
    <button
      {...rest}
      disabled={disabled || memuat}
      className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIAN[varian]} ${className}`}
    >
      {memuat ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : Ikon && <Ikon className="h-4 w-4" aria-hidden />}
      <span>{children}</span>
    </button>
  );
}

/** Daftar syarat password: hijau bila terpenuhi. Mengikuti aturan backend (8-64 karakter, huruf dan angka). */
export function SyaratPassword({ password, lainnya }: { password: string; lainnya?: string[] }) {
  const syarat = [
    { ok: password.length >= 8, teks: 'Minimal 8 karakter' },
    { ok: /[A-Za-z]/.test(password), teks: 'Mengandung huruf' },
    { ok: /\d/.test(password), teks: 'Mengandung angka' },
    { ok: password.length <= 64, teks: 'Maksimal 64 karakter' },
    ...(lainnya && lainnya.length ? [{ ok: !lainnya.some((x) => x && password.toLowerCase() === x.toLowerCase()), teks: 'Berbeda dari email dan password lama' }] : []),
  ];

  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]" aria-label="Syarat password">
      {syarat.map((s) => (
        <li key={s.teks} className={`flex items-center gap-1.5 ${password ? (s.ok ? 'text-emerald-700' : 'text-coral') : 'text-ink-muted'}`}>
          <CircleCheck className={`h-3 w-3 flex-shrink-0 ${password && s.ok ? '' : 'opacity-40'}`} aria-hidden />
          {s.teks}
        </li>
      ))}
    </ul>
  );
}

export const passwordSah = (p: string) => p.length >= 8 && p.length <= 64 && /[A-Za-z]/.test(p) && /\d/.test(p);
