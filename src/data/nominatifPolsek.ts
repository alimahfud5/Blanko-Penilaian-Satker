import type { AspectDefinition, PejabatPenilai, PersonnelRecord } from '../types/assessment';

export const SATKER_KESATUAN = 'POLRESTABES SEMARANG';
export const SATKER_POLSEK = 'POLSEK SEMARANG SELATAN';

export const DEFAULT_PEJABAT_PENILAI: PejabatPenilai = {
  nama: 'RISMANTO, S.H., M.H.',
  pangkat: 'KOMPOL',
  nrp: '73020406',
  jabatan: 'KAPOLSEK SEMARANG SELATAN',
  kesatuan: SATKER_KESATUAN,
};

export const ASPECT_DEFINITIONS: AspectDefinition[] = [
  {
    no: 1,
    aspek: 'Keimanan',
    indikator: [
      'Mengakui adanya Tuhan Yang Maha Esa dan bersedia menyembah-Nya sekaligus menolak paham anti Tuhan (atheisme).',
      'Tidak terindikasi/berafiliasi dengan paham agama yang bertentangan dengan nilai-nilai luhur dan kepribadian bangsa Indonesia serta kearifan lokal.',
    ],
  },
  {
    no: 2,
    aspek: 'Ibadah keseharian',
    indikator: [
      'Taat menjalankan perintah agama dan beribadah menurut agama dan kepercayannya.',
      'Aktif mengikuti kegiatan keagamaan yang diselenggarakan oleh dinas dan lingkungan sekitarnya.',
    ],
  },
  {
    no: 3,
    aspek: 'Kepedulian sosial',
    indikator: [
      'Memiliki perasaan bertanggung jawab atas kesulitan yang dihadapi orang lain dan terdorong untuk membantu.',
      'Memiliki sikap suka menolong dan tenggang rasa/empati serta aksi sosial di lingkungan kedinasan dan masyarakat sekitar.',
    ],
  },
  {
    no: 4,
    aspek: 'Etika/moral/akhlak',
    indikator: [
      'Memiliki sikap respek yang tinggi sesuai dengan hirarki yang berlaku dan berperilaku baik terhadap orang lain disekitarnya.',
      'Teraplikasinya taqwa dalam perilaku keseharian (jujur, disiplin, bijaksana, hati-hati dalam bertindak, tidak banyak bicara tapi banyak bekerja, tidak menyakiti orang lain dan tidak suka mengadu domba.',
    ],
  },
  {
    no: 5,
    aspek: 'Toleransi beragama',
    indikator: [
      'Bersikap saling menghormati terhadap segala perbedaan antar agama, perbedaan intern seagama dan perbedaan umat beragama dengan pemerintah.',
      'Melaksanakan ajaran agama dengan tetap mengedepankan harmoni dalam kehidupan kedinasan, bermasyarakat, berbangsa dan bernegara (moderasi beragama).',
    ],
  },
  {
    no: 6,
    aspek: 'Kehidupan rumah tangga',
    indikator: [
      'Memiliki keluarga yang harmonis (komunikatif, jujur, setia, pengertian, saling menjaga kehormatan dan saling menyayangi).',
      'Bersikap baik terhadap orang tua/mertua dan keluarga besar suami isteri.',
    ],
  },
];

export const CATATAN_LIST: string[] = [
  'Agar Pejabat Penilai/Atasan Langsung memberi nilai pada tiap-tiap aspek.',
  'Nilai dari setiap aspek maksimal 90 (sembilan puluh).',
  'Nilai yang diinput adalah jumlah nilai keseluruhan.',
];

// Data Nominatif November 2026 Polsek Semarang Selatan (58 Personel)
export const NOMINATIF_DATABASE: PersonnelRecord[] = [
  { no: 1, nama: 'RISMANTO, S.H., M.H.', pangkat: 'KOMPOL', nrp: '73020406', jabatan: 'KAPOLSEK' },
  { no: 2, nama: 'GINYONO, S.H.', pangkat: 'AKP', nrp: '70100153', jabatan: 'WAKA POLSEK' },
  { no: 3, nama: 'KISWORO, S.H.', pangkat: 'IPTU', nrp: '71070044', jabatan: 'PS. KANITBINMAS' },
  { no: 4, nama: 'Dr. TRI SUTRINO, S.H., M.H.', pangkat: 'IPTU', nrp: '72050205', jabatan: 'KANIT RESKRIM' },
  { no: 5, nama: 'SUBIANTO, S.H.', pangkat: 'IPTU', nrp: '72100003', jabatan: 'KANITINTELKAM' },
  { no: 6, nama: 'M. ALI MAGHFUR, S.H.', pangkat: 'IPTU', nrp: '74080418', jabatan: 'PS.KANIT SAMAPTA' },
  { no: 7, nama: 'TEGUH SANTOSO, S.H., M.M.', pangkat: 'IPDA', nrp: '83120118', jabatan: 'KANIT PROPAM' },
  { no: 8, nama: 'SUKIJAN', pangkat: 'AIPTU', nrp: '69010254', jabatan: 'PS.PANITOPSNAL 1 UNIT RESKRIM' },
  { no: 9, nama: 'ADI GESIT SATATA', pangkat: 'AIPTU', nrp: '72120148', jabatan: 'BANIT SAMAPTA' },
  { no: 10, nama: 'ANDI SETIYANTO', pangkat: 'AIPTU', nrp: '73120096', jabatan: 'BHABIN MUGASSARI' },
  { no: 11, nama: 'TRIMANTO', pangkat: 'AIPTU', nrp: '73050517', jabatan: 'BANIT LANTAS' },
  { no: 12, nama: 'I YADI YANTO SUPYAN', pangkat: 'AIPTU', nrp: '74020269', jabatan: 'BHABIN WONODRI' },
  { no: 13, nama: 'AHMAD SOKI', pangkat: 'AIPTU', nrp: '75050022', jabatan: 'PS. PANIT 3 SAMAPTA' },
  { no: 14, nama: 'TAUFIKURAHMAN', pangkat: 'AIPTU', nrp: '76040696', jabatan: 'PS. PANIT 2 LANTAS' },
  { no: 15, nama: 'AGUS PURNOMO', pangkat: 'AIPTU', nrp: '78081511', jabatan: 'PS. PANIT 1 SAMAPTA' },
  { no: 16, nama: 'HARDIYANTO', pangkat: 'AIPTU', nrp: '79010899', jabatan: 'BANIT INTELKAM' },
  { no: 17, nama: 'AGUS PRASTYANTO', pangkat: 'AIPTU', nrp: '79021084', jabatan: 'PS. KASIHUMAS' },
  { no: 18, nama: 'METRIZAL, S.H.', pangkat: 'AIPTU', nrp: '79051605', jabatan: 'BHABIN RANDUSARI' },
  { no: 19, nama: 'ALI MAHFUD', pangkat: 'AIPTU', nrp: '79081059', jabatan: 'PS. KA SIUM' },
  { no: 20, nama: 'SYAIFUL BAHRI, S.H.', pangkat: 'AIPTU', nrp: '80030582', jabatan: 'PS.KA SPKT 1' },
  { no: 21, nama: 'SUHARTANTO, S.H.', pangkat: 'AIPTU', nrp: '80040997', jabatan: 'BHABIN PLEBURAN' },
  { no: 22, nama: 'ANTON RAHARDJO, S.H.', pangkat: 'AIPTU', nrp: '80100908', jabatan: 'PS. PANITOPSNAL INTEL' },
  { no: 23, nama: 'EKO PRIYANTO, S.H.', pangkat: 'AIPTU', nrp: '81050986', jabatan: 'BANIT RESKRIM' },
  { no: 24, nama: 'BAMBANG TYAS CAHYA YULIANTO', pangkat: 'AIPTU', nrp: '81070388', jabatan: 'PS.PANITOPSNAL 3 UNIT RESKRIM' },
  { no: 25, nama: 'SUTADI DWI SETYONO', pangkat: 'AIPTU', nrp: '82090194', jabatan: 'BANIT SAMAPTA' },
  { no: 26, nama: 'SINGGIH RIYADI', pangkat: 'AIPTU', nrp: '83070106', jabatan: 'PS.PANITOPSNAL 2 UNIT RESKRIM' },
  { no: 27, nama: 'BANGUN WASKITO, S.H.', pangkat: 'AIPTU', nrp: '83070934', jabatan: 'PS.KA SPKT 2' },
  { no: 28, nama: 'FERY EKO SAPUTRO', pangkat: 'AIPTU', nrp: '84050075', jabatan: 'BANIT SAMAPTA' },
  { no: 29, nama: 'A. ADI WIDYANTORO, S.H.', pangkat: 'AIPTU', nrp: '84030769', jabatan: 'BHABIN LAMPER LOR' },
  { no: 30, nama: 'SUPRIYATNO', pangkat: 'AIPDA', nrp: '72100456', jabatan: 'BANIT SAMAPTA' },
  { no: 31, nama: 'MUSLIH', pangkat: 'AIPDA', nrp: '78041138', jabatan: 'BHABIN LAMPER KIDUL' },
  { no: 32, nama: 'TONO WIYONO', pangkat: 'AIPDA', nrp: '80110655', jabatan: 'BANIT SAMAPTA' },
  { no: 33, nama: 'EDI BAMBANG MUDIONO', pangkat: 'AIPDA', nrp: '82120819', jabatan: 'BHABIN BULUSTALAN' },
  { no: 34, nama: 'ARIEF MUNDRIANTO, S.H.', pangkat: 'AIPTU', nrp: '82050373', jabatan: 'BANIT LANTAS' },
  { no: 35, nama: 'WARDOYO', pangkat: 'AIPDA', nrp: '83101282', jabatan: 'BANIT SAMAPTA' },
  { no: 36, nama: 'JATMIKO NUR. P, S.H.', pangkat: 'AIPDA', nrp: '84051714', jabatan: 'PS. PANIT 2 SAMAPTA' },
  { no: 37, nama: 'ANDI WIBAWA', pangkat: 'AIPDA', nrp: '84081372', jabatan: 'PS. PANIT 1 LANTAS' },
  { no: 38, nama: 'CANDRA MARMESA, S.H.', pangkat: 'AIPDA', nrp: '84091212', jabatan: 'BHABIN LAMPER TENGAH' },
  { no: 39, nama: 'PURBO DWI LAKSONO', pangkat: 'AIPDA', nrp: '84091593', jabatan: 'BANIT SAMAPTA' },
  { no: 40, nama: 'SINAR EKO PANUNTUN', pangkat: 'AIPDA', nrp: '84120677', jabatan: 'BANIT SAMAPTA' },
  { no: 41, nama: 'DEDY SETYO WIDODO', pangkat: 'AIPDA', nrp: '84120839', jabatan: 'BANIT PROPAM' },
  { no: 42, nama: 'AGUNG WITONO', pangkat: 'AIPDA', nrp: '84121525', jabatan: 'BANIT RESKRIM' },
  { no: 43, nama: 'IJMAL AKMAL, S.H.', pangkat: 'AIPDA', nrp: '85011391', jabatan: 'BANIT RESKRIM' },
  { no: 44, nama: 'ACHMAD TAUFIK, S.H.', pangkat: 'AIPDA', nrp: '85020792', jabatan: 'PS.PANITYANMIN UNIT INTELKAM' },
  { no: 45, nama: 'MUCHAMAD TOFIQ HIDAYAT, S.H.', pangkat: 'AIPDA', nrp: '85041815', jabatan: 'PS. KA SPKT 3' },
  { no: 46, nama: 'DODIK EKO ARIPRABOWO, S.H.', pangkat: 'AIPDA', nrp: '85061749', jabatan: 'PS. PANIT 2 BINMAS' },
  { no: 47, nama: 'ERI SETYAWAN', pangkat: 'AIPDA', nrp: '85081180', jabatan: 'BANIT LANTAS' },
  { no: 48, nama: 'YUDHA SEPTYAWAN', pangkat: 'AIPDA', nrp: '85090287', jabatan: 'BHABIN PETERONGAN' },
  { no: 49, nama: 'ARIS ARDIANSYAH, S.H.', pangkat: 'AIPDA', nrp: '86020708', jabatan: 'PS. PANITMIN INTEL' },
  { no: 50, nama: 'ACHMAD ARWANI, S.Psi', pangkat: 'AIPDA', nrp: '86051244', jabatan: 'BHABIN BARUSARI' },
  { no: 51, nama: 'SARWO EDY', pangkat: 'AIPDA', nrp: '86121201', jabatan: 'PS. PANIT 1 UNIT BINMAS' },
  { no: 52, nama: 'HENGKI SETIAJI WIBOWO', pangkat: 'AIPDA', nrp: '87110151', jabatan: 'BAMIN SPKT 1' },
  { no: 53, nama: 'HERRY PUSPITA WIJAYA, S.H.', pangkat: 'AIPDA', nrp: '88040065', jabatan: 'BANIT INTELKAM' },
  { no: 54, nama: 'WAHYU ARIEF S', pangkat: 'BRIPKA', nrp: '87070766', jabatan: 'BAMIN SPKT 1' },
  { no: 55, nama: 'WIWIK HARYANTO', pangkat: 'BRIPKA', nrp: '77070917', jabatan: 'BAMIN SPKT 2' },
  { no: 56, nama: 'MUNIFATUL LUTHFIAH', pangkat: 'BRIGADIR', nrp: '95100760', jabatan: 'BANIT BINMAS' },
  { no: 57, nama: 'AFIF YUDHA PRATAMA', pangkat: 'BRIPTU', nrp: '97040637', jabatan: 'BAMIN SPKT 3' },
  { no: 58, nama: 'YUNI KURNIA HAPSARI', pangkat: 'PENGATUR', nrp: '197906252014122003', jabatan: 'BANUM SIUM', isNip: true },
];
