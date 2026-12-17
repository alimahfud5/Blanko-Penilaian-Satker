import { jsPDF } from 'jspdf';
import { ASPECT_DEFINITIONS, CATATAN_LIST } from '../data/nominatifPolsek';
import type { BlangkoFormData } from '../types/assessment';
import {
  DEFAULT_PEJABAT_SIGNATURE_URL,
  resolveImageForPdf,
  type ResolvedSignatureImage,
} from './defaultPejabatSignature';
import { calculateTotalScore, clampAspectScore, numberToIndonesianWords } from './terbilang';

export function buildPdfFilename(form: BlangkoFormData): string {
  const safeNrp = (form.anggota.nrp || 'TANPA_NRP').replace(/[^a-zA-Z0-9_-]/g, '');
  return `Nilai Kesatuan ${safeNrp}.pdf`;
}

export async function generateBlangkoPdf(form: BlangkoFormData): Promise<{ filename: string }> {
  const [anggotaSigImg, pejabatSigImg] = await Promise.all([
    resolveImageForPdf(form.anggotaSignatureDataUrl),
    resolveImageForPdf(form.pejabatSignatureDataUrl || DEFAULT_PEJABAT_SIGNATURE_URL),
  ]);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const marginLeft = 18;
  const marginRight = 18;
  const contentWidth = pageWidth - marginLeft - marginRight; // 174mm
  let y = 17;

  // Title: BLANGKO PENILAIAN ROHANI SATKER (centered & underlined)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  const title = 'BLANGKO PENILAIAN ROHANI SATKER';
  doc.text(title, pageWidth / 2, y, { align: 'center' });
  const titleWidth = doc.getTextWidth(title);
  doc.setLineWidth(0.35);
  doc.line((pageWidth - titleWidth) / 2, y + 0.9, (pageWidth + titleWidth) / 2, y + 0.9);
  y += 9;

  // Helper for metadata blocks 1 & 2
  const renderPersonSection = (
    heading: string,
    rows: Array<{ letter: string; label: string; value: string; boldValue?: boolean }>,
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(heading, marginLeft, y);
    y += 4.6;

    const labelX = marginLeft + 7;
    const colonX = marginLeft + 47;
    const valueX = marginLeft + 50;

    for (const row of rows) {
      doc.setFont('helvetica', 'normal');
      doc.text(`${row.letter}.`, labelX, y);
      doc.text(row.label, labelX + 5, y);
      doc.text(':', colonX, y);

      doc.setFont('helvetica', row.boldValue ? 'bold' : 'normal');
      const wrappedVal = doc.splitTextToSize(row.value || '-', contentWidth - 52);
      doc.text(wrappedVal, valueX, y);
      y += Math.max(1, wrappedVal.length) * 4.4;
    }
  };

  renderPersonSection('1.   Pejabat penilai/atasan langsung:', [
    { letter: 'a', label: 'Nama', value: form.pejabat.nama, boldValue: false },
    {
      letter: 'b',
      label: 'Pangkat/NRP/NIP',
      value: `${form.pejabat.pangkat}/ ${form.pejabat.nrp}`,
    },
    { letter: 'c', label: 'Jabatan', value: form.pejabat.jabatan },
    { letter: 'd', label: 'Kesatuan', value: form.pejabat.kesatuan },
  ]);

  y += 2.2;

  renderPersonSection('2.   Anggota yang dinilai', [
    { letter: 'a', label: 'Nama', value: form.anggota.nama || '-' },
    {
      letter: 'b',
      label: 'Pangkat/NRP/NIP',
      value:
        form.anggota.pangkat || form.anggota.nrp
          ? `${form.anggota.pangkat || '-'} / ${form.anggota.nrp || '-'}`
          : '-',
    },
    { letter: 'c', label: 'Jabatan', value: form.anggota.jabatan || '-' },
    { letter: 'd', label: 'Kesatuan', value: form.anggota.kesatuan || '-' },
  ]);

  y += 3;

  // Table Geometry
  const colNo = 10;
  const colAspek = 31;
  const colIndikator = 95;
  const colNilai = 19;
  const colKet = 19; // Total = 174mm

  const xNo = marginLeft;
  const xAspek = xNo + colNo;
  const xIndikator = xAspek + colAspek;
  const xNilai = xIndikator + colIndikator;
  const xKet = xNilai + colNilai;
  const tableRight = xKet + colKet;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);

  // Table Header
  const headerHeight = 8;
  doc.rect(xNo, y, contentWidth, headerHeight);
  doc.line(xAspek, y, xAspek, y + headerHeight);
  doc.line(xIndikator, y, xIndikator, y + headerHeight);
  doc.line(xNilai, y, xNilai, y + headerHeight);
  doc.line(xKet, y, xKet, y + headerHeight);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  const headerTextY = y + 5.3;
  doc.text('NO', xNo + colNo / 2, headerTextY, { align: 'center' });
  doc.text('ASPEK', xAspek + colAspek / 2, headerTextY, { align: 'center' });
  doc.text('INDIKATOR', xIndikator + colIndikator / 2, headerTextY, { align: 'center' });
  doc.text('NILAI', xNilai + colNilai / 2, headerTextY, { align: 'center' });
  doc.text('KET', xKet + colKet / 2, headerTextY, { align: 'center' });
  y += headerHeight;

  // Table Body Rows
  const lineHeight = 3.55;
  const cellPadY = 1.8;

  for (const def of ASPECT_DEFINITIONS) {
    const scoreObj = form.scores.find((s) => s.no === def.no);
    const nilai = clampAspectScore(scoreObj?.nilai ?? 90);
    const ket = scoreObj?.ket ?? '';

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);

    const aspekLines = doc.splitTextToSize(def.aspek, colAspek - 3.5);

    const bulletBlocks = def.indikator.map((ind) =>
      doc.splitTextToSize(ind, colIndikator - 7.5),
    );
    const totalIndicatorLines = bulletBlocks.reduce((acc, lines) => acc + lines.length, 0);

    const contentLines = Math.max(aspekLines.length, totalIndicatorLines);
    const rowHeight = Math.max(12, contentLines * lineHeight + cellPadY * 2 + (bulletBlocks.length - 1) * 0.8);

    // Draw row outer & inner borders
    doc.rect(xNo, y, contentWidth, rowHeight);
    doc.line(xAspek, y, xAspek, y + rowHeight);
    doc.line(xIndikator, y, xIndikator, y + rowHeight);
    doc.line(xNilai, y, xNilai, y + rowHeight);
    doc.line(xKet, y, xKet, y + rowHeight);

    // NO
    doc.setFontSize(8.5);
    doc.text(`${def.no}.`, xNo + colNo / 2, y + cellPadY + 3, { align: 'center' });

    // ASPEK
    doc.setFontSize(8.3);
    doc.text(aspekLines, xAspek + 1.8, y + cellPadY + 3);

    // INDIKATOR bullets
    doc.setFontSize(8.0);
    let indY = y + cellPadY + 2.8;
    for (const block of bulletBlocks) {
      doc.text('-', xIndikator + 2, indY);
      doc.text(block, xIndikator + 5.2, indY);
      indY += block.length * lineHeight + 0.8;
    }

    // NILAI (vertically centered)
    doc.setFontSize(9);
    doc.text(String(nilai), xNilai + colNilai / 2, y + rowHeight / 2 + 1, { align: 'center' });

    // KET
    if (ket.trim()) {
      doc.setFontSize(8);
      const ketLines = doc.splitTextToSize(ket.trim(), colKet - 3);
      doc.text(ketLines, xKet + colKet / 2, y + rowHeight / 2 + 1, { align: 'center' });
    }

    y += rowHeight;
  }

  // Total Row
  const totalScore = calculateTotalScore(form.scores);
  const terbilang = numberToIndonesianWords(totalScore);
  const totalRowHeight = 7.5;
  const mergedWidth = colNo + colAspek + colIndikator;

  doc.rect(xNo, y, contentWidth, totalRowHeight);
  doc.line(xNilai, y, xNilai, y + totalRowHeight);
  doc.line(xKet, y, xKet, y + totalRowHeight);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`Jumlah nilai total = ${terbilang}`, xNo + mergedWidth / 2 - 4, y + 5, {
    align: 'center',
  });
  doc.text(String(totalScore), xNilai + colNilai / 2, y + 5, { align: 'center' });
  y += totalRowHeight + 3.5;

  // Catatan
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text('Catatan:', marginLeft, y);
  y += 3.8;
  CATATAN_LIST.forEach((note, idx) => {
    doc.text(`${idx + 1}.`, marginLeft, y);
    doc.text(note, marginLeft + 5, y);
    y += 3.7;
  });

  // Ensure enough spacing before signature footer without overflowing A4
  y = Math.max(y + 5, 232);
  if (y > 246) y = 246;

  // Date & Location
  const leftSigCenter = marginLeft + 34;
  const rightSigCenter = tableRight - 36;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${form.kota || 'Semarang'},       ${form.bulanTahun || 'November 2026'}`, rightSigCenter - 26, y);
  y += 6.5;

  // Signature Headers
  doc.text('ANGGOTA YANG DINILAI', leftSigCenter, y, { align: 'center' });
  doc.text('PEJABAT PENILAI/ATASAN LANGSUNG', rightSigCenter, y, { align: 'center' });

  const nameY = y + 21;

  // Anggota Name (underlined) + Rank/NRP
  const anggotaName = form.anggota.nama || '........................................';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(anggotaName, leftSigCenter, nameY, { align: 'center' });
  const anggotaNameWidth = doc.getTextWidth(anggotaName);
  doc.setLineWidth(0.3);
  doc.line(
    leftSigCenter - anggotaNameWidth / 2,
    nameY + 0.8,
    leftSigCenter + anggotaNameWidth / 2,
    nameY + 0.8,
  );
  const idLabel = form.anggota.isNip ? 'NIP' : 'NRP';
  const anggotaSub =
    form.anggota.pangkat || form.anggota.nrp
      ? `${form.anggota.pangkat || '-'} ${idLabel} ${form.anggota.nrp || '-'}`
      : 'PANGKAT NRP ................';
  doc.text(anggotaSub, leftSigCenter, nameY + 4.5, { align: 'center' });

  // Pejabat Name (normal & underlined) + Rank/NRP
  const pejabatName = form.pejabat.nama;
  doc.setFont('helvetica', 'normal');
  doc.text(pejabatName, rightSigCenter, nameY, { align: 'center' });
  const pejabatNameWidth = doc.getTextWidth(pejabatName);
  doc.line(
    rightSigCenter - pejabatNameWidth / 2,
    nameY + 0.8,
    rightSigCenter + pejabatNameWidth / 2,
    nameY + 0.8,
  );
  doc.setFont('helvetica', 'normal');
  doc.text(`${form.pejabat.pangkat} NRP ${form.pejabat.nrp}`, rightSigCenter, nameY + 4.5, {
    align: 'center',
  });

  // Draw transparent signature images over the signature area so strokes can overlap text above and below
  const sigBoxTop = y - 5.5;
  const sigBoxHeight = 32;
  const sigMaxWidth = 66;

  const drawSignature = (sig: ResolvedSignatureImage | null, centerX: number) => {
    if (!sig) return;
    try {
      const ratio = Math.min(sigMaxWidth / sig.width, sigBoxHeight / sig.height);
      const drawW = sig.width * ratio;
      const drawH = sig.height * ratio;
      const drawX = centerX - drawW / 2;
      const drawY = sigBoxTop + (sigBoxHeight - drawH) / 2;
      doc.addImage(sig.dataUrl, 'PNG', drawX, drawY, drawW, drawH, undefined, 'MEDIUM');
    } catch {
      // Ignore malformed image data gracefully
    }
  };

  drawSignature(anggotaSigImg, leftSigCenter);
  drawSignature(pejabatSigImg, rightSigCenter);

  const filename = buildPdfFilename(form);
  doc.save(filename);
  return { filename };
}
