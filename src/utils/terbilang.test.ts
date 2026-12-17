import test from 'node:test';
import assert from 'node:assert/strict';
import { NOMINATIF_DATABASE } from '../data/nominatifPolsek';
import {
  calculateTotalScore,
  clampAspectScore,
  findPersonnelByNrp,
  formatJabatanSatker,
  normalizeNrp,
  numberToIndonesianWords,
  searchPersonnel,
} from './terbilang';

test('database contains all 58 personnel from nominatif sheet', () => {
  assert.equal(NOMINATIF_DATABASE.length, 58);
  assert.equal(NOMINATIF_DATABASE[0].nama, 'RISMANTO, S.H., M.H.');
  assert.equal(NOMINATIF_DATABASE[57].nama, 'YUNI KURNIA HAPSARI');
  assert.equal(NOMINATIF_DATABASE[57].isNip, true);
});

test('normalizeNrp strips non-numeric characters', () => {
  assert.equal(normalizeNrp(' 8405-0075 '), '84050075');
  assert.equal(normalizeNrp('19790625 201412 2 003'), '197906252014122003');
});

test('findPersonnelByNrp returns exact match for valid NRP and NIP', () => {
  const fery = findPersonnelByNrp('84050075', NOMINATIF_DATABASE);
  assert.ok(fery);
  assert.equal(fery.nama, 'FERY EKO SAPUTRO');
  assert.equal(fery.pangkat, 'AIPTU');
  assert.equal(fery.jabatan, 'BANIT SAMAPTA');

  const feryFormatted = findPersonnelByNrp(' 8405 0075 ', NOMINATIF_DATABASE);
  assert.equal(feryFormatted?.nama, 'FERY EKO SAPUTRO');

  const yuni = findPersonnelByNrp('197906252014122003', NOMINATIF_DATABASE);
  assert.ok(yuni);
  assert.equal(yuni.pangkat, 'PENGATUR');
  assert.equal(yuni.isNip, true);

  assert.equal(findPersonnelByNrp('99999999', NOMINATIF_DATABASE), undefined);
  assert.equal(findPersonnelByNrp('', NOMINATIF_DATABASE), undefined);
});

test('formatJabatanSatker formats unit roles consistently', () => {
  assert.equal(formatJabatanSatker('BANIT SAMAPTA'), 'BANIT SAMAPTA POLSEK SEMARANG SELATAN');
  assert.equal(formatJabatanSatker('KAPOLSEK'), 'KAPOLSEK SEMARANG SELATAN');
  assert.equal(formatJabatanSatker('WAKA POLSEK'), 'WAKA POLSEK SEMARANG SELATAN');
  assert.equal(
    formatJabatanSatker('BANIT SAMAPTA POLSEK SEMARANG SELATAN'),
    'BANIT SAMAPTA POLSEK SEMARANG SELATAN',
  );
});

test('numberToIndonesianWords converts scores accurately', () => {
  assert.equal(numberToIndonesianWords(0), 'Nol');
  assert.equal(numberToIndonesianWords(90), 'Sembilan Puluh');
  assert.equal(numberToIndonesianWords(100), 'Seratus');
  assert.equal(numberToIndonesianWords(111), 'Seratus Sebelas');
  assert.equal(numberToIndonesianWords(485), 'Empat Ratus Delapan Puluh Lima');
  assert.equal(numberToIndonesianWords(535), 'Lima Ratus Tiga Puluh Lima');
  assert.equal(numberToIndonesianWords(540), 'Lima Ratus Empat Puluh');
});

test('score clamping and total calculation enforce 0..90 range per aspect', () => {
  assert.equal(clampAspectScore(95), 90);
  assert.equal(clampAspectScore(-10), 0);
  assert.equal(clampAspectScore(87.6), 88);

  const total = calculateTotalScore([
    { no: 1, nilai: 90, ket: '' },
    { no: 2, nilai: 90, ket: '' },
    { no: 3, nilai: 90, ket: '' },
    { no: 4, nilai: 90, ket: '' },
    { no: 5, nilai: 90, ket: '' },
    { no: 6, nilai: 90, ket: '' },
  ]);
  assert.equal(total, 540);
});

test('searchPersonnel filters by name, NRP, pangkat, or jabatan', () => {
  const samapta = searchPersonnel('SAMAPTA', NOMINATIF_DATABASE);
  assert.ok(samapta.length > 5);
  const byNrp = searchPersonnel('97040637', NOMINATIF_DATABASE);
  assert.equal(byNrp.length, 1);
  assert.equal(byNrp[0].nama, 'AFIF YUDHA PRATAMA');
});

test('buildPdfFilename produces Nilai Kesatuan <NRP>.pdf', async () => {
  const { buildPdfFilename } = await import('./pdfGenerator');
  const name = buildPdfFilename({
    pejabat: {
      nama: 'RISMANTO, S.H., M.H.',
      pangkat: 'KOMPOL',
      nrp: '73020406',
      jabatan: 'KAPOLSEK SEMARANG SELATAN',
      kesatuan: 'POLRESTABES SEMARANG',
    },
    anggota: {
      nama: 'FERY EKO SAPUTRO',
      pangkat: 'AIPTU',
      nrp: '84050075',
      jabatan: 'BANIT SAMAPTA POLSEK SEMARANG SELATAN',
      kesatuan: 'POLRESTABES SEMARANG',
    },
    scores: [{ no: 1, nilai: 90, ket: '' }],
    kota: 'Semarang',
    bulanTahun: 'November 2026',
    anggotaSignatureDataUrl: null,
    pejabatSignatureDataUrl: null,
  });
  assert.equal(name, 'Nilai Kesatuan 84050075.pdf');
});
