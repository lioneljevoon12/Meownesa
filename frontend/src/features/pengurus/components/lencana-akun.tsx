import { KELAS_STATUS_AKUN, NAMA_STATUS_AKUN } from '../helpers';
import type { StatusAkun } from '../types';

export function LencanaStatusAkun({ status }: { status: StatusAkun }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${KELAS_STATUS_AKUN[status]}`}>{NAMA_STATUS_AKUN[status]}</span>;
}
