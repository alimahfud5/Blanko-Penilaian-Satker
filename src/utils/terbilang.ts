import { SATKER_POLSEK } from '../data/nominatifPolsek';
import type { AspectScore, PersonnelRecord } from '../types/assessment';

const SATUAN_KATA = [
  '',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
  'Sebelas',
];

function convertBelowThousand(n: number): string {
  if (n === 0) return '';
  if (n < 12) return SATUAN_KATA[n];
  if (n < 20) return `${SATUAN_KATA[n - 10]} Belas`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const rem = n % 10;
    return rem === 0
      ? `${SATUAN_KATA[tens]} Puluh`
      : `${SATUAN_KATA[tens]} Puluh ${SATUAN_KATA[rem]}`;
  }
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const prefix = hundreds === 1 ? 'Seratus' : `${SATUAN_KATA[hundreds]} Ratus`;
  return rem === 0 ? prefix : `${prefix} ${convertBelowThousand(rem)}`;
}

export function numberToIndonesianWords(num: number): string {
  const safe = Math.max(0, Math.floor(num));
  if (safe === 0) return 'Nol';

  if (safe < 1000) {
    return convertBelowThousand(safe);
  }

  const thousands = Math.floor(safe / 1000);
  const rem = safe % 1000;
  const prefix = thousands === 1 ? 'Seribu' : `${convertBelowThousand(thousands)} Ribu`;
  return rem === 0 ? prefix : `${prefix} ${convertBelowThousand(rem)}`;
}

export function normalizeNrp(input: string): string {
  return input.replace(/\D/g, '').trim();
}

export function findPersonnelByNrp(
  nrpInput: string,
  database: PersonnelRecord[],
): PersonnelRecord | undefined {
  const cleaned = normalizeNrp(nrpInput);
  if (!cleaned) return undefined;
  return database.find((person) => normalizeNrp(person.nrp) === cleaned);
}

export function searchPersonnel(
  query: string,
  database: PersonnelRecord[],
): PersonnelRecord[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return database;
  const numericQuery = normalizeNrp(query);

  return database.filter((person) => {
    const matchNama = person.nama.toLowerCase().includes(trimmed);
    const matchPangkat = person.pangkat.toLowerCase().includes(trimmed);
    const matchJabatan = person.jabatan.toLowerCase().includes(trimmed);
    const matchNrp = numericQuery
      ? normalizeNrp(person.nrp).includes(numericQuery)
      : person.nrp.toLowerCase().includes(trimmed);
    return matchNama || matchPangkat || matchJabatan || matchNrp;
  });
}

export function formatJabatanSatker(jabatan: string): string {
  const clean = jabatan.trim().toUpperCase();
  if (!clean) return '';
  if (clean.includes('SEMARANG SELATAN')) return clean;
  if (clean === 'KAPOLSEK') return 'KAPOLSEK SEMARANG SELATAN';
  if (clean === 'WAKA POLSEK') return 'WAKA POLSEK SEMARANG SELATAN';
  return `${clean} ${SATKER_POLSEK}`;
}

export function clampAspectScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(90, Math.round(value)));
}

export function calculateTotalScore(scores: AspectScore[]): number {
  return scores.reduce((sum, item) => sum + clampAspectScore(item.nilai), 0);
}
