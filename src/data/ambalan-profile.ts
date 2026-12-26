export interface AmbalanInfo {
  id: 'Ki Hajar' | 'R.A Kartini';
  name: string;
  genderLabel: string;
  gudepNumber: string;
  tagline: string;
  description: string;
  focus: string;
  values: string[];
}

export const SCHOOL_INFO = {
  schoolName: 'SMKN 1 Soreang',
  nickname: 'KIRANI',
  gudep: '04.105 - 04.106',
  organizationName: 'Pramuka Penegak SMKN 1 Soreang',
  ambalanCombined: 'Ambalan Ki Hajar Dewantara & R.A Kartini',
  address:
    'Jl. Raya Soreang - Banjaran No. KM 1, Cingcin, Kec. Soreang, Kabupaten Bandung, Jawa Barat 40921',
  secretariat: 'Sanggar Pramuka SMKN 1 Soreang (Gedung Barat)',
  email: 'pramuka@smkn1soreang.sch.id',
  phone: '(022) 5891667',
  instagram: '@pramuka_smkn1soreang',
  routineSchedule: [
    {
      day: 'Jumat',
      time: '14.30 - 16.30 WIB',
      activity: 'Latihan Rutin Mingguan (Materi & Praktik Kepramukaan)',
      location: 'Lapangan Utama SMKN 1 Soreang',
    },
    {
      day: 'Sabtu (Pekan 2 & 4)',
      time: '08.00 - 11.30 WIB',
      activity: 'Pendalaman SKU, Pionering & Koordinasi Dewan Ambalan',
      location: 'Sanggar Pramuka SMKN 1 Soreang',
    },
  ],
};

export const HISTORY_PARAGRAPHS = [
  'Gerakan Pramuka Pangkalan SMKN 1 Soreang (Gudep 04.105 - 04.106) berdiri sebagai wadah pembinaan karakter, kepemimpinan, dan kecakapan hidup bagi peserta didik melalui kepramukaan golongan Penegak. Nama dua tokoh bangsa dipilih sebagai identitas ambalan: Ki Hajar Dewantara untuk satuan putra dan R.A Kartini untuk satuan putri.',
  'Pemilihan nama Ki Hajar Dewantara mencerminkan semangat keteladanan pendidikan (Ing Ngarsa Sung Tuladha, Ing Madya Mangun Karsa, Tut Wuri Handayani), sedangkan R.A Kartini merepresentasikan semangat emansipasi, kecerdasan, serta keberanian dalam berkarya bagi masyarakat.',
  'Hingga saat ini, kedua ambalan aktif menyelenggarakan latihan rutin, pelantikan Penegak Bantara dan Laksana, kegiatan bakti sosial lingkungan sekolah, serta berpartisipasi dalam agenda kepramukaan tingkat Ranting, Cabang, hingga Daerah termasuk ajang Aktivitas Gerakan Pramuka (AGP).',
];

export const VISION_TEXT =
  'Terwujudnya generasi Penegak SMKN 1 Soreang yang beriman, berkarakter disiplin, mandiri, berjiwa kepemimpinan, serta aktif memberi manfaat bagi sekolah dan masyarakat berlandaskan Tri Satya dan Dasa Darma Pramuka.';

export const MISSION_LIST = [
  'Menyelenggarakan latihan kepramukaan rutin yang terstruktur, edukatif, dan relevan dengan kebutuhan generasi muda.',
  'Membina kedisiplinan, tanggung jawab, serta kemampuan kerja sama tim melalui kegiatan lapangan dan organisasi.',
  'Mengembangkan keterampilan kepemimpinan melalui pengelolaan Dewan Ambalan yang transparan dan akuntabel.',
  'Menumbuhkan kepedulian sosial dan lingkungan melalui program bakti masyarakat dan aksi bersih lingkungan.',
  'Meningkatkan kesiapan anggota dalam mencapai kecakapan umum (SKU) dan kecakapan khusus (SKK).',
];

export const AMBALAN_LIST: AmbalanInfo[] = [
  {
    id: 'Ki Hajar',
    name: 'Ambalan Ki Hajar Dewantara',
    genderLabel: 'Satuan Putra',
    gudepNumber: 'Gudep 04.105',
    tagline: 'Ing Ngarsa Sung Tuladha, Ing Madya Mangun Karsa, Tut Wuri Handayani',
    description:
      'Satuan Penegak putra SMKN 1 Soreang yang berfokus pada keteladanan sikap, penguasaan keterampilan lapangan, pionering, serta kepemimpinan yang bertanggung jawab.',
    focus: 'Keteladanan sikap, pionering, dan kesiapsiagaan lapangan.',
    values: ['Keteladanan', 'Kedisiplinan', 'Tangguh di Lapangan'],
  },
  {
    id: 'R.A Kartini',
    name: 'Ambalan R.A Kartini',
    genderLabel: 'Satuan Putri',
    gudepNumber: 'Gudep 04.106',
    tagline: 'Habis Gelap Terbitlah Terang',
    description:
      'Satuan Penegak putri SMKN 1 Soreang yang menumbuhkan semangat belajar, kreativitas, kepedulian sosial, serta kepemimpinan yang berdaya dan santun.',
    focus: 'Kreativitas, wawasan kebangsaan, dan kepedulian sosial.',
    values: ['Mandiri', 'Kreatif & Berdaya', 'Peduli Sesama'],
  },
];
