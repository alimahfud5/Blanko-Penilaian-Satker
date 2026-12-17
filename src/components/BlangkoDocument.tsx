import React from 'react';
import { PenLine } from 'lucide-react';
import { ASPECT_DEFINITIONS, CATATAN_LIST } from '../data/nominatifPolsek';
import type { BlangkoFormData } from '../types/assessment';
import { calculateTotalScore, clampAspectScore, numberToIndonesianWords } from '../utils/terbilang';

interface BlangkoDocumentProps {
  form: BlangkoFormData;
  onRequestAnggotaSign: () => void;
  onRequestPejabatSign: () => void;
}

export const BlangkoDocument: React.FC<BlangkoDocumentProps> = ({
  form,
  onRequestAnggotaSign,
  onRequestPejabatSign,
}) => {
  const totalScore = calculateTotalScore(form.scores);
  const terbilang = numberToIndonesianWords(totalScore);
  const anggotaIdLabel = form.anggota.isNip ? 'NIP' : 'NRP';

  return (
    <div
      data-testid="blangko-document"
      className="print-sheet document-font mx-auto w-full max-w-[820px] rounded-xl border border-slate-200 bg-white px-6 py-8 text-black shadow-sm sm:px-12 sm:py-11"
    >
      {/* Title */}
      <h1 className="mb-6 text-center text-[15px] font-medium tracking-wide underline underline-offset-4">
        BLANGKO PENILAIAN ROHANI SATKER
      </h1>

      {/* 1. Pejabat penilai/atasan langsung */}
      <div className="mb-4 text-[13px] leading-[1.45]">
        <p className="mb-0.5">1. &nbsp; Pejabat penilai/atasan langsung:</p>
        <div className="ml-6 grid grid-cols-[175px_12px_1fr] gap-y-0.5">
          <span>a. &nbsp; Nama</span>
          <span>:</span>
          <span data-testid="doc-pejabat-nama" className="font-normal">{form.pejabat.nama}</span>

          <span>b. &nbsp; Pangkat/NRP/NIP</span>
          <span>:</span>
          <span>
            {form.pejabat.pangkat}/ {form.pejabat.nrp}
          </span>

          <span>c. &nbsp; Jabatan</span>
          <span>:</span>
          <span>{form.pejabat.jabatan}</span>

          <span>d. &nbsp; Kesatuan</span>
          <span>:</span>
          <span>{form.pejabat.kesatuan}</span>
        </div>
      </div>

      {/* 2. Anggota yang dinilai */}
      <div className="mb-5 text-[13px] leading-[1.45]">
        <p className="mb-0.5">2. &nbsp; Anggota yang dinilai</p>
        <div className="ml-6 grid grid-cols-[175px_12px_1fr] gap-y-0.5">
          <span>a. &nbsp; Nama</span>
          <span>:</span>
          <span data-testid="doc-anggota-nama" className={form.anggota.nama ? 'font-normal' : 'text-slate-400'}>
            {form.anggota.nama || 'Masukkan NRP untuk mengisi otomatis'}
          </span>

          <span>b. &nbsp; Pangkat/NRP/NIP</span>
          <span>:</span>
          <span data-testid="doc-anggota-pangkat-nrp" className={form.anggota.nrp ? '' : 'text-slate-400'}>
            {form.anggota.pangkat || form.anggota.nrp
              ? `${form.anggota.pangkat || '-'} / ${form.anggota.nrp || '-'}`
              : '- / -'}
          </span>

          <span>c. &nbsp; Jabatan</span>
          <span>:</span>
          <span data-testid="doc-anggota-jabatan" className={form.anggota.jabatan ? '' : 'text-slate-400'}>
            {form.anggota.jabatan || '-'}
          </span>

          <span>d. &nbsp; Kesatuan</span>
          <span>:</span>
          <span data-testid="doc-anggota-kesatuan" className={form.anggota.kesatuan ? '' : 'text-slate-400'}>
            {form.anggota.kesatuan || '-'}
          </span>
        </div>
      </div>

      {/* Assessment Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-black text-[11.5px] leading-[1.35]">
          <thead>
            <tr>
              <th className="w-10 border border-black px-2 py-2 text-center font-bold">NO</th>
              <th className="w-36 border border-black px-2.5 py-2 text-center font-bold">ASPEK</th>
              <th className="border border-black px-3 py-2 text-center font-bold">INDIKATOR</th>
              <th className="w-16 border border-black px-2 py-2 text-center font-bold">NILAI</th>
              <th className="w-20 border border-black px-2 py-2 text-center font-bold">KET</th>
            </tr>
          </thead>
          <tbody>
            {ASPECT_DEFINITIONS.map((def) => {
              const scoreObj = form.scores.find((s) => s.no === def.no);
              const nilai = clampAspectScore(scoreObj?.nilai ?? 90);
              const ket = scoreObj?.ket ?? '';
              return (
                <tr key={def.no}>
                  <td className="border border-black px-2 py-2 text-center align-top tabular-nums">
                    {def.no}.
                  </td>
                  <td className="border border-black px-2.5 py-2 align-top">{def.aspek}</td>
                  <td className="border border-black px-2.5 py-2 align-top">
                    <ul className="space-y-1">
                      {def.indikator.map((ind, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span aria-hidden="true">-</span>
                          <span>{ind}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="border border-black px-2 py-2 text-center align-middle tabular-nums">
                    {nilai}
                  </td>
                  <td className="border border-black px-2 py-2 text-center align-middle">
                    {ket}
                  </td>
                </tr>
              );
            })}
            <tr>
              <td
                colSpan={3}
                className="border border-black px-3 py-2 text-center font-bold"
                data-testid="doc-total-terbilang"
              >
                Jumlah nilai total = {terbilang}
              </td>
              <td
                className="border border-black px-2 py-2 text-center font-bold tabular-nums"
                data-testid="doc-total-score"
              >
                {totalScore}
              </td>
              <td className="border border-black px-2 py-2" />
            </tr>
          </tbody>
        </table>
      </div>

      {/* Catatan */}
      <div className="mt-2.5 text-[11.5px] leading-[1.4]">
        <p>Catatan:</p>
        <ol className="ml-4 list-decimal space-y-0.5 pl-1">
          {CATATAN_LIST.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ol>
      </div>

      {/* Date and Signatures */}
      <div className="mt-9 text-[13px]">
        <div className="grid grid-cols-2 gap-6">
          <div />
          <div className="text-center">
            <p>
              {form.kota || 'Semarang'}, &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {form.bulanTahun || 'November 2026'}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-6 text-center">
          {/* Left: ANGGOTA YANG DINILAI */}
          <div className="relative flex flex-col items-center">
            <p className="relative z-0">ANGGOTA YANG DINILAI</p>
            <div className="relative my-1 flex h-16 w-full items-center justify-center">
              {form.anggotaSignatureDataUrl ? (
                <button
                  type="button"
                  onClick={onRequestAnggotaSign}
                  title="Klik untuk mengubah tanda tangan anggota"
                  className="absolute -top-7 -bottom-9 left-1/2 z-10 flex w-64 -translate-x-1/2 items-center justify-center rounded border border-transparent transition-colors hover:border-slate-300/70"
                >
                  <img
                    src={form.anggotaSignatureDataUrl}
                    alt="Tanda tangan anggota yang dinilai"
                    data-testid="anggota-signature-img"
                    className="pointer-events-none h-full w-full object-contain mix-blend-multiply"
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRequestAnggotaSign}
                  className="no-print relative z-10 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-500 transition-colors hover:border-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <PenLine className="h-3.5 w-3.5" />
                  Klik atau Simpan PDF untuk TTD
                </button>
              )}
            </div>
            <p className="relative z-0 font-normal underline underline-offset-4">
              {form.anggota.nama || '........................................'}
            </p>
            <p className="relative z-0 mt-0.5">
              {form.anggota.pangkat || form.anggota.nrp
                ? `${form.anggota.pangkat || '-'} ${anggotaIdLabel} ${form.anggota.nrp || '-'}`
                : 'PANGKAT NRP ................'}
            </p>
          </div>

          {/* Right: PEJABAT PENILAI/ATASAN LANGSUNG */}
          <div className="relative flex flex-col items-center">
            <p className="relative z-0">PEJABAT PENILAI/ATASAN LANGSUNG</p>
            <div className="relative my-1 flex h-16 w-full items-center justify-center">
              {form.pejabatSignatureDataUrl ? (
                <button
                  type="button"
                  onClick={onRequestPejabatSign}
                  title="Klik untuk mengubah tanda tangan pejabat penilai"
                  className="absolute -top-7 -bottom-9 left-1/2 z-10 flex w-64 -translate-x-1/2 items-center justify-center rounded border border-transparent transition-colors hover:border-slate-300/70"
                >
                  <img
                    src={form.pejabatSignatureDataUrl}
                    alt="Tanda tangan pejabat penilai"
                    data-testid="pejabat-signature-img"
                    className="pointer-events-none h-full w-full object-contain mix-blend-multiply"
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRequestPejabatSign}
                  className="no-print relative z-10 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-600"
                >
                  <PenLine className="h-3.5 w-3.5" />
                  Opsional: TTD Pejabat
                </button>
              )}
            </div>
            <p data-testid="doc-pejabat-sig-nama" className="relative z-0 font-normal underline underline-offset-4">{form.pejabat.nama}</p>
            <p className="relative z-0 mt-0.5">
              {form.pejabat.pangkat} NRP {form.pejabat.nrp}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
