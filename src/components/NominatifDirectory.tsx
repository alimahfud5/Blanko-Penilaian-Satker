import React, { useMemo, useState } from 'react';
import { Search, UserCheck } from 'lucide-react';
import type { PersonnelRecord } from '../types/assessment';
import { searchPersonnel } from '../utils/terbilang';

interface NominatifDirectoryProps {
  database: PersonnelRecord[];
  selectedNrp: string;
  onSelectPerson: (person: PersonnelRecord) => void;
}

export const NominatifDirectory: React.FC<NominatifDirectoryProps> = ({
  database,
  selectedNrp,
  onSelectPerson,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => searchPersonnel(query, database), [query, database]);

  return (
    <section className="mx-auto w-full max-w-[1200px] rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Data Nominatif Polsek Semarang Selatan
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            November 2026 <span aria-hidden="true">·</span> Polrestabes Semarang{' '}
            <span aria-hidden="true">·</span>{' '}
            <span className="font-mono-tabular">{filtered.length}</span> dari{' '}
            <span className="font-mono-tabular">{database.length}</span> personel
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari NRP, nama, pangkat, jabatan..."
            aria-label="Cari data nominatif personel"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Mobile stacked list (no horizontal scroll) */}
      <div className="divide-y divide-slate-100 sm:hidden">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500">
            Tidak ada personel yang cocok dengan pencarian &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filtered.map((person) => {
            const isSelected = person.nrp === selectedNrp;
            return (
              <div
                key={person.no}
                className={`flex items-center justify-between gap-3 px-4 py-3 ${
                  isSelected ? 'bg-slate-50' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{person.nama}</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {person.pangkat} <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono-tabular">{person.nrp}</span>
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{person.jabatan}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPerson(person)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {isSelected ? 'Terpilih' : 'Pilih'}
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="w-14 px-4 py-3 text-center">No</th>
              <th className="px-4 py-3">Nama</th>
              <th className="w-32 px-4 py-3">Pangkat</th>
              <th className="w-44 px-4 py-3">NRP / NIP</th>
              <th className="px-4 py-3">Jabatan</th>
              <th className="w-36 px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                  Tidak ada personel yang cocok dengan pencarian &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              filtered.map((person) => {
                const isSelected = person.nrp === selectedNrp;
                return (
                  <tr
                    key={person.no}
                    className={`transition-colors hover:bg-slate-50 ${
                      isSelected ? 'bg-slate-50' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 text-center text-xs text-slate-500 font-mono-tabular">
                      {person.no}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{person.nama}</td>
                    <td className="px-4 py-2.5 text-slate-700">{person.pangkat}</td>
                    <td className="px-4 py-2.5 text-slate-800 font-mono-tabular">{person.nrp}</td>
                    <td className="px-4 py-2.5 text-slate-700">{person.jabatan}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectPerson(person)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {isSelected ? 'Terpilih' : 'Pilih'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
