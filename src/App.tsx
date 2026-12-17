import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FileDown,
  Search,
  Users,
} from 'lucide-react';
import { BlangkoDocument } from './components/BlangkoDocument';
import { NominatifDirectory } from './components/NominatifDirectory';
import { SignatureModal } from './components/SignatureModal';
import {
  ASPECT_DEFINITIONS,
  DEFAULT_PEJABAT_PENILAI,
  NOMINATIF_DATABASE,
  SATKER_KESATUAN,
} from './data/nominatifPolsek';
import type { AspectScore, BlangkoFormData, PersonnelRecord } from './types/assessment';
import { DEFAULT_PEJABAT_SIGNATURE_URL } from './utils/defaultPejabatSignature';
import { generateBlangkoPdf } from './utils/pdfGenerator';
import {
  findPersonnelByNrp,
  formatJabatanSatker,
  normalizeNrp,
  searchPersonnel,
} from './utils/terbilang';

const INITIAL_SCORES: AspectScore[] = ASPECT_DEFINITIONS.map((def) => ({
  no: def.no,
  nilai: 90,
  ket: '',
}));

function createInitialFormState(): BlangkoFormData {
  return {
    pejabat: { ...DEFAULT_PEJABAT_PENILAI },
    anggota: {
      nama: '',
      pangkat: '',
      nrp: '',
      jabatan: '',
      kesatuan: '',
      isNip: false,
    },
    scores: INITIAL_SCORES,
    kota: 'Semarang',
    bulanTahun: 'November 2026',
    anggotaSignatureDataUrl: null,
    pejabatSignatureDataUrl: DEFAULT_PEJABAT_SIGNATURE_URL,
  };
}

type ActiveTab = 'formulir' | 'nominatif';
type SignModalMode = null | 'anggota_pdf' | 'anggota_only' | 'pejabat_only';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('formulir');
  const [nrpInput, setNrpInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [form, setForm] = useState<BlangkoFormData>(() => createInitialFormState());
  const [signModalMode, setSignModalMode] = useState<SignModalMode>(null);
  const [nrpError, setNrpError] = useState<string | null>(null);
  const [savedPdfName, setSavedPdfName] = useState<string | null>(null);

  const nrpInputRef = useRef<HTMLInputElement | null>(null);

  const matchedRecord = useMemo(
    () => findPersonnelByNrp(nrpInput, NOMINATIF_DATABASE),
    [nrpInput],
  );

  const suggestions = useMemo(() => {
    const trimmed = nrpInput.trim();
    if (!trimmed || matchedRecord) return [];
    return searchPersonnel(trimmed, NOMINATIF_DATABASE).slice(0, 6);
  }, [nrpInput, matchedRecord]);

  const applyPersonnelRecord = (person: PersonnelRecord) => {
    setNrpInput(person.nrp);
    setShowSuggestions(false);
    setNrpError(null);
    setSavedPdfName(null);
    setForm((prev) => ({
      ...prev,
      anggota: {
        nama: person.nama,
        pangkat: person.pangkat,
        nrp: person.nrp,
        jabatan: formatJabatanSatker(person.jabatan),
        kesatuan: SATKER_KESATUAN,
        isNip: Boolean(person.isNip),
      },
      anggotaSignatureDataUrl:
        prev.anggota.nrp === person.nrp ? prev.anggotaSignatureDataUrl : null,
    }));
  };

  const handleNrpChange = (value: string) => {
    setNrpInput(value);
    setNrpError(null);
    setSavedPdfName(null);

    const exact = findPersonnelByNrp(value, NOMINATIF_DATABASE);
    if (exact) {
      applyPersonnelRecord(exact);
      return;
    }

    const cleaned = normalizeNrp(value);
    setShowSuggestions(value.trim().length > 0);
    setForm((prev) => ({
      ...prev,
      anggota: {
        nama: '',
        pangkat: '',
        nrp: cleaned || value.trim(),
        jabatan: '',
        kesatuan: '',
        isNip: false,
      },
      anggotaSignatureDataUrl: null,
    }));
  };

  const switchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenSavePdf = () => {
    if (!form.anggota.nama.trim() || !form.anggota.nrp.trim()) {
      switchTab('formulir');
      setNrpError('Masukkan NRP anggota terlebih dahulu sebelum menyimpan PDF.');
      setTimeout(() => nrpInputRef.current?.focus(), 0);
      return;
    }
    setNrpError(null);
    setSignModalMode('anggota_pdf');
  };

  const handleSignatureConfirm = async (dataUrl: string) => {
    if (signModalMode === 'anggota_pdf') {
      const updatedForm: BlangkoFormData = {
        ...form,
        anggotaSignatureDataUrl: dataUrl,
        pejabatSignatureDataUrl: form.pejabatSignatureDataUrl ?? DEFAULT_PEJABAT_SIGNATURE_URL,
      };
      setForm(updatedForm);
      setSignModalMode(null);
      const { filename } = await generateBlangkoPdf(updatedForm);
      setSavedPdfName(filename);
      return;
    }

    if (signModalMode === 'anggota_only') {
      setForm((prev) => ({ ...prev, anggotaSignatureDataUrl: dataUrl }));
      setSignModalMode(null);
      return;
    }

    if (signModalMode === 'pejabat_only') {
      setForm((prev) => ({ ...prev, pejabatSignatureDataUrl: dataUrl }));
      setSignModalMode(null);
    }
  };

  const handleDirectDownloadPdf = async () => {
    if (!form.anggota.nama.trim() || !form.anggota.nrp.trim()) {
      setNrpError('Masukkan NRP anggota terlebih dahulu sebelum menyimpan PDF.');
      nrpInputRef.current?.focus();
      return;
    }
    const { filename } = await generateBlangkoPdf(form);
    setSavedPdfName(filename);
  };

  const anggotaIdLabel = form.anggota.isNip ? 'NIP' : 'NRP';

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 on desktop, clean wrap on 390px mobile */}
      <header className="no-print border-b border-slate-200 bg-white sm:sticky sm:top-0 sm:z-30">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:flex-nowrap sm:gap-8 sm:px-6 sm:py-3.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              switchTab('formulir');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Penilaian Rohani Satker
          </a>

          <nav
            className="order-3 flex w-full items-center gap-6 border-t border-slate-100 pt-2 sm:order-none sm:w-auto sm:border-t-0 sm:pt-0"
            aria-label="Navigasi utama"
          >
            <button
              type="button"
              onClick={() => switchTab('formulir')}
              className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'formulir'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Formulir Blangko
            </button>
            <button
              type="button"
              onClick={() => switchTab('nominatif')}
              className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'nominatif'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Data Nominatif
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleOpenSavePdf}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:px-4 whitespace-nowrap shrink-0"
            >
              <FileDown className="h-4 w-4" />
              Simpan PDF
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6">
        {activeTab === 'nominatif' ? (
          <NominatifDirectory
            database={NOMINATIF_DATABASE}
            selectedNrp={form.anggota.nrp}
            onSelectPerson={(person) => {
              applyPersonnelRecord(person);
              switchTab('formulir');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_1fr]">
            {/* Left Control Panel: hanya input NRP dan Simpan PDF */}
            <aside className="no-print space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="nrp-input" className="text-sm font-semibold text-slate-900">
                    Masukkan NRP / NIP
                  </label>
                  <button
                    type="button"
                    onClick={() => switchTab('nominatif')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline whitespace-nowrap shrink-0"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Daftar ({NOMINATIF_DATABASE.length})
                  </button>
                </div>

                <div className="relative mt-2">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={nrpInputRef}
                    id="nrp-input"
                    type="text"
                    value={nrpInput}
                    onChange={(e) => handleNrpChange(e.target.value)}
                    onFocus={() => {
                      if (nrpInput.trim() && !matchedRecord) setShowSuggestions(true);
                    }}
                    placeholder="Contoh: 84050075"
                    autoComplete="off"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm font-medium text-slate-900 font-mono-tabular placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />

                  {showSuggestions && suggestions.length > 0 && (
                    <ul
                      role="listbox"
                      aria-label="Saran personel berdasarkan NRP atau nama"
                      className="absolute z-20 mt-1.5 max-h-60 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                    >
                      {suggestions.map((person) => (
                        <li key={person.no}>
                          <button
                            type="button"
                            onClick={() => applyPersonnelRecord(person)}
                            className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">{person.nama}</p>
                              <p className="truncate text-slate-500">
                                {person.pangkat} · {person.jabatan}
                              </p>
                            </div>
                            <span className="shrink-0 text-slate-700 font-mono-tabular">
                              {person.nrp}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Inline Match / Validation Feedback */}
                {nrpError ? (
                  <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                    {nrpError}
                  </p>
                ) : matchedRecord ? (
                  <p className="mt-2 text-xs font-medium text-emerald-700" data-testid="nrp-match-status">
                    Terisi otomatis: {matchedRecord.nama} <span aria-hidden="true">·</span>{' '}
                    {matchedRecord.pangkat}
                  </p>
                ) : nrpInput.trim().length > 0 ? (
                  <p className="mt-2 text-xs text-amber-700">
                    NRP tidak ditemukan di database nominatif.
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    Ketik NRP untuk mengisi seluruh blangko secara otomatis.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleOpenSavePdf}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <FileDown className="h-4 w-4" />
                Simpan PDF
              </button>

              {savedPdfName && (
                <div
                  role="status"
                  data-testid="pdf-saved-status"
                  className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <div className="min-w-0">
                    <p className="font-medium">TTD terpasang &amp; PDF tersimpan</p>
                    <p className="mt-0.5 truncate text-emerald-700">{savedPdfName}</p>
                    <button
                      type="button"
                      onClick={handleDirectDownloadPdf}
                      className="mt-1 font-semibold underline underline-offset-2 hover:text-emerald-950"
                    >
                      Unduh ulang PDF
                    </button>
                  </div>
                </div>
              )}
            </aside>

            {/* Right Live Blangko A4 Preview */}
            <div className="min-w-0">
              <BlangkoDocument
                form={form}
                onRequestAnggotaSign={() => {
                  if (!form.anggota.nama.trim() || !form.anggota.nrp.trim()) {
                    setNrpError('Masukkan NRP anggota terlebih dahulu sebelum membubuhkan TTD.');
                    nrpInputRef.current?.focus();
                    return;
                  }
                  setSignModalMode('anggota_only');
                }}
                onRequestPejabatSign={() => setSignModalMode('pejabat_only')}
              />
            </div>
          </div>
        )}
      </main>

      {/* Signature Modal */}
      <SignatureModal
        isOpen={signModalMode !== null}
        targetTitle={
          signModalMode === 'pejabat_only'
            ? 'Pembubuhan Tanda Tangan Pejabat Penilai'
            : 'Pembubuhan Tanda Tangan Anggota yang Dinilai'
        }
        signerName={
          signModalMode === 'pejabat_only'
            ? form.pejabat.nama
            : form.anggota.nama || 'Anggota yang Dinilai'
        }
        signerSub={
          signModalMode === 'pejabat_only'
            ? `${form.pejabat.pangkat} NRP ${form.pejabat.nrp}`
            : `${form.anggota.pangkat || '-'} ${anggotaIdLabel} ${form.anggota.nrp || '-'}`
        }
        existingSignature={
          signModalMode === 'pejabat_only'
            ? form.pejabatSignatureDataUrl
            : form.anggotaSignatureDataUrl
        }
        submitLabel={
          signModalMode === 'anggota_pdf'
            ? 'Terapkan TTD & Simpan PDF'
            : 'Terapkan Tanda Tangan'
        }
        onClose={() => setSignModalMode(null)}
        onConfirm={handleSignatureConfirm}
      />
    </div>
  );
}
