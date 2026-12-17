export interface PersonnelRecord {
  no: number;
  nama: string;
  pangkat: string;
  nrp: string;
  jabatan: string;
  ket?: string;
  isNip?: boolean;
}

export interface AspectDefinition {
  no: number;
  aspek: string;
  indikator: string[];
}

export interface AspectScore {
  no: number;
  nilai: number;
  ket: string;
}

export interface PejabatPenilai {
  nama: string;
  pangkat: string;
  nrp: string;
  jabatan: string;
  kesatuan: string;
}

export interface AnggotaDinilai {
  nama: string;
  pangkat: string;
  nrp: string;
  jabatan: string;
  kesatuan: string;
  isNip?: boolean;
}

export interface BlangkoFormData {
  pejabat: PejabatPenilai;
  anggota: AnggotaDinilai;
  scores: AspectScore[];
  kota: string;
  bulanTahun: string;
  anggotaSignatureDataUrl: string | null;
  pejabatSignatureDataUrl: string | null;
}
