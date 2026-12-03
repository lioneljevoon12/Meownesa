export interface TitikPeta {
  id_lokasi: number;
  nama_lokasi: string;
  id_kampus: number;
  nama_kampus: string;
  lat: number;
  lng: number;
  jumlah_kucing: number;
  jumlah_siap_adopsi: number;
}

export interface KampusPeta {
  id_kampus: number;
  nama_kampus: string;
  pusat: { lat: number; lng: number } | null;
  jumlah_lokasi: number;
  jumlah_kucing: number;
}

export interface Persebaran {
  titik: TitikPeta[];
  kampus: KampusPeta[];
}

export interface MetaPersebaran {
  total_titik: number;
  tanpa_koordinat: number;
}
