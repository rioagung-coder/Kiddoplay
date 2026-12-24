import type { ArenaGame, ArenaPatternToken } from '../types/arenaGames';
import type { ColorObjectKind } from './arenaData';

const SORT_PALETTES = [
  {
    a: { bg: 'bg-[#FEF1E4]', text: 'text-[#B25E21]' },
    b: { bg: 'bg-[#E6F4F1]', text: 'text-[#1E756B]' },
    card: { accentBg: 'bg-[#FEF1E4]', accentText: 'text-[#B25E21]', swatchHex: '#F4A261' },
  },
  {
    a: { bg: 'bg-[#FCF5DE]', text: 'text-[#7F6111]' },
    b: { bg: 'bg-[#EBF4FA]', text: 'text-[#2D6285]' },
    card: { accentBg: 'bg-[#EBF4FA]', accentText: 'text-[#2D6285]', swatchHex: '#4B82A8' },
  },
  {
    a: { bg: 'bg-[#F2EEF8]', text: 'text-[#5C4A7E]' },
    b: { bg: 'bg-[#E6F4F1]', text: 'text-[#1E756B]' },
    card: { accentBg: 'bg-[#F2EEF8]', accentText: 'text-[#5C4A7E]', swatchHex: '#7D6A9E' },
  },
];

// 15 Sorting Games — 12 items each (6 Group A + 6 Group B = 180 items)
const SORT_RAW: Array<{
  title: string;
  subtitle: string;
  curriculum: 'Montessori' | 'Reggio Emilia' | 'EYFS';
  ageLabel: '1–3 th' | '2–4 th' | '3–5 th';
  labelA: string;
  hintA: string;
  labelB: string;
  hintB: string;
  itemsA: string[];
  itemsB: string[];
}> = [
  {
    title: 'Besar vs Kecil',
    subtitle: 'Bandingkan ukuran benda sekitar',
    curriculum: 'Montessori',
    ageLabel: '1–3 th',
    labelA: 'Besar',
    hintA: 'Ukurannya luas',
    labelB: 'Kecil',
    hintB: 'Ukurannya mungil',
    itemsA: ['Gajah', 'Rumah', 'Bus', 'Paus', 'Pohon', 'Kereta'],
    itemsB: ['Semut', 'Kancing', 'Biji', 'Lebah', 'Siput', 'Tetes Air'],
  },
  {
    title: 'Panas vs Dingin',
    subtitle: 'Latih kepekaan suhu benda',
    curriculum: 'Montessori',
    ageLabel: '2–4 th',
    labelA: 'Panas',
    hintA: 'Hati-hati hangat',
    labelB: 'Dingin',
    hintB: 'Terasa sejuk',
    itemsA: ['Sup Hangat', 'Matahari', 'Teh Panas', 'Kompor', 'Jaket Hangat', 'Lampu Panas'],
    itemsB: ['Es Batu', 'Salju', 'Air Kulkas', 'Kipas Angin', 'Hujan Sejuk', 'Awan Dingin'],
  },
  {
    title: 'Keras vs Lembut',
    subtitle: 'Mengenal tekstur dengan aman',
    curriculum: 'Montessori',
    ageLabel: '1–3 th',
    labelA: 'Keras',
    hintA: 'Kokoh disentuh',
    labelB: 'Lembut',
    hintB: 'Empuk nyaman',
    itemsA: ['Batu', 'Kayu', 'Sendok', 'Piring', 'Meja', 'Roda'],
    itemsB: ['Bantal', 'Kapas', 'Selimut', 'Boneka', 'Handuk', 'Bulu Burung'],
  },
  {
    title: 'Cepat vs Lambat',
    subtitle: 'Bandingkan kecepatan gerak',
    curriculum: 'EYFS',
    ageLabel: '2–4 th',
    labelA: 'Cepat',
    hintA: 'Melesat gesit',
    labelB: 'Lambat',
    hintB: 'Pelan-pelan',
    itemsA: ['Pesawat', 'Cheetah', 'Kereta', 'Mobil', 'Kuda', 'Helikopter'],
    itemsB: ['Siput', 'Kura-kura', 'Ulat', 'Becak', 'Langkah Pelan', 'Awan'],
  },
  {
    title: 'Di Dalam vs Di Luar',
    subtitle: 'Tempat benda berada di rumah',
    curriculum: 'EYFS',
    ageLabel: '1–3 th',
    labelA: 'Di Dalam',
    hintA: 'Dalam ruangan',
    labelB: 'Di Luar',
    hintB: 'Di halaman/langit',
    itemsA: ['Bantal', 'Sofa', 'Mangkuk', 'Kompor', 'Handuk', 'Selimut'],
    itemsB: ['Pohon', 'Awan', 'Ayunan', 'Matahari', 'Pelangi', 'Hujan'],
  },
  {
    title: 'Manis vs Asam',
    subtitle: 'Kenali rasa buah & makanan',
    curriculum: 'Reggio Emilia',
    ageLabel: '3–5 th',
    labelA: 'Manis',
    hintA: 'Rasa gula/madu',
    labelB: 'Asam',
    hintB: 'Rasa segar kecut',
    itemsA: ['Madu', 'Pisang', 'Kurma', 'Biskuit', 'Apel', 'Semangka'],
    itemsB: ['Jeruk Nipis', 'Lemon', 'Belimbing', 'Jeruk', 'Anggur', 'Tetes Lemon'],
  },
  {
    title: 'Hidup vs Benda Mati',
    subtitle: 'Bedakan yang tumbuh & tidak',
    curriculum: 'Montessori',
    ageLabel: '3–5 th',
    labelA: 'Makhluk Hidup',
    hintA: 'Tumbuh & bernapas',
    labelB: 'Benda Mati',
    hintB: 'Tidak tumbuh',
    itemsA: ['Kucing', 'Bunga', 'Pohon', 'Kelinci', 'Kupu-kupu', 'Bebek'],
    itemsB: ['Kursi', 'Batu', 'Topi', 'Buku', 'Sendok', 'Sepatu'],
  },
  {
    title: 'Darat vs Laut',
    subtitle: 'Habitat teman hewan dunia',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    labelA: 'Darat',
    hintA: 'Hidup di tanah',
    labelB: 'Laut',
    hintB: 'Berenang di air',
    itemsA: ['Singa', 'Rusa', 'Kelinci', 'Gajah', 'Jerapah', 'Kucing'],
    itemsB: ['Lumba-lumba', 'Paus', 'Gurita', 'Ikan', 'Kepiting', 'Kura-kura'],
  },
  {
    title: 'Terbang vs Berjalan',
    subtitle: 'Cara bergerak makhluk hidup',
    curriculum: 'EYFS',
    ageLabel: '2–4 th',
    labelA: 'Terbang',
    hintA: 'Punya sayap',
    labelB: 'Berjalan',
    hintB: 'Pakai kaki',
    itemsA: ['Elang', 'Kupu-kupu', 'Lebah', 'Burung', 'Pesawat', 'Helikopter'],
    itemsB: ['Kuda', 'Anjing', 'Kambing', 'Domba', 'Sapi', 'Penguin'],
  },
  {
    title: 'Mainan vs Makanan',
    subtitle: 'Kelompokkan sesuai fungsinya',
    curriculum: 'Montessori',
    ageLabel: '1–3 th',
    labelA: 'Mainan',
    hintA: 'Untuk bermain',
    labelB: 'Makanan',
    hintB: 'Untuk dimakan',
    itemsA: ['Bola', 'Balok', 'Boneka', 'Balon', 'Sepeda', 'Ayunan'],
    itemsB: ['Apel', 'Roti', 'Wortel', 'Pisang', 'Keju', 'Biskuit'],
  },
  {
    title: 'Bersih vs Perlu Dicuci',
    subtitle: 'Latih kebiasaan rapi harian',
    curriculum: 'Montessori',
    ageLabel: '2–4 th',
    labelA: 'Sudah Bersih',
    hintA: 'Siap dipakai',
    labelB: 'Perlu Dicuci',
    hintB: 'Taruh keranjang',
    itemsA: ['Baju Lipat', 'Handuk Baru', 'Piring Kering', 'Sepatu Rapi', 'Bantal', 'Jaket'],
    itemsB: ['Kaus Lumpur', 'Kaus Kaki Bau', 'Mangkuk Sup', 'Sendok Sup', 'Sabun Mandi', 'Tangan'],
  },
  {
    title: 'Siang vs Malam',
    subtitle: 'Aktivitas sesuai waktu hari',
    curriculum: 'EYFS',
    ageLabel: '2–4 th',
    labelA: 'Siang Hari',
    hintA: 'Terang & aktif',
    labelB: 'Malam Hari',
    hintB: 'Tenang & tidur',
    itemsA: ['Main Taman', 'Matahari', 'Piknik', 'Sepeda', 'Pelangi', 'Awan'],
    itemsB: ['Bulan', 'Sikat Tidur', 'Lampu Tidur', 'Bintang', 'Bantal', 'Selimut'],
  },
  {
    title: 'Buah vs Sayur',
    subtitle: 'Mengenal pangan sehat harian',
    curriculum: 'EYFS',
    ageLabel: '2–4 th',
    labelA: 'Buah',
    hintA: 'Segar & manis',
    labelB: 'Sayur',
    hintB: 'Teman lauk',
    itemsA: ['Mangga', 'Semangka', 'Anggur', 'Apel', 'Pisang', 'Pir'],
    itemsB: ['Bayam', 'Wortel', 'Brokoli', 'Daun', 'Sup Sayur', 'Biji'],
  },
  {
    title: 'Berat vs Ringan',
    subtitle: 'Perkirakan bobot benda',
    curriculum: 'Montessori',
    ageLabel: '3–5 th',
    labelA: 'Berat',
    hintA: 'Butuh tenaga',
    labelB: 'Ringan',
    hintB: 'Mudah diangkat',
    itemsA: ['Semangka', 'Batu Besar', 'Meja', 'Sofa', 'Gajah', 'Bus'],
    itemsB: ['Bulu Burung', 'Kertas', 'Balon', 'Daun', 'Kapas', 'Kupu-kupu'],
  },
  {
    title: 'Suara Pelan vs Keras',
    subtitle: 'Latih kepekaan telinga anak',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    labelA: 'Pelan',
    hintA: 'Lembut di telinga',
    labelB: 'Keras',
    hintB: 'Terdengar jauh',
    itemsA: ['Bisikan', 'Langkah Kucing', 'Kipas Pelan', 'Kupu-kupu', 'Awan', 'Daun'],
    itemsB: ['Petir', 'Klakson', 'Gong', 'Bel Pintu', 'Alarm', 'Teriak'],
  },
];

// Pattern tokens helper
const tk = (label: string, color: string, shape: ArenaPatternToken['shape']): ArenaPatternToken => ({
  label,
  color,
  shape,
});

const TOKENS = {
  tealCircle: tk('Bulat Hijau', '#2A9D8F', 'circle'),
  orangeCircle: tk('Bulat Oranye', '#F4A261', 'circle'),
  yellowStar: tk('Bintang Kuning', '#E9C46A', 'star'),
  coralSquare: tk('Kotak Coral', '#D96B52', 'square'),
  blueTri: tk('Segitiga Biru', '#4B82A8', 'triangle'),
  purpleDiamond: tk('Belah Ungu', '#7D6A9E', 'diamond'),
  limeCircle: tk('Bulat Muda', '#84B84D', 'circle'),
  pinkStar: tk('Bintang Pink', '#E07A9A', 'star'),
};

const TOKEN_POOL = Object.values(TOKENS);

const pickWrong = (ans: ArenaPatternToken, preferred?: ArenaPatternToken): ArenaPatternToken[] => {
  const out: ArenaPatternToken[] = [];
  if (preferred && preferred.label !== ans.label) out.push(preferred);
  for (const t of TOKEN_POOL) {
    if (out.length >= 2) break;
    if (t.label !== ans.label && !out.some((x) => x.label === t.label)) {
      out.push(t);
    }
  }
  return out;
};

type SeqItem = { seq: ArenaPatternToken[]; ans: ArenaPatternToken; wrong: ArenaPatternToken[] };

const makePatternSet = (
  a: ArenaPatternToken,
  b: ArenaPatternToken,
  c: ArenaPatternToken,
  d: ArenaPatternToken
): SeqItem[] => [
  // 12 progressive pattern puzzles (AB, BA, AAB, ABB, ABC, ABCD variations)
  { seq: [a, b, a], ans: b, wrong: pickWrong(b, a) },
  { seq: [b, a, b], ans: a, wrong: pickWrong(a, b) },
  { seq: [a, b, a, b, a], ans: b, wrong: pickWrong(b, c) },
  { seq: [b, c, b], ans: c, wrong: pickWrong(c, b) },
  { seq: [a, a, b, a], ans: a, wrong: pickWrong(a, b) },
  { seq: [a, b, b, a], ans: b, wrong: pickWrong(b, a) },
  { seq: [c, c, a, c], ans: c, wrong: pickWrong(c, a) },
  { seq: [a, c, c, a], ans: c, wrong: pickWrong(c, d) },
  { seq: [a, b, c, a], ans: b, wrong: pickWrong(b, c) },
  { seq: [b, c, a, b], ans: c, wrong: pickWrong(c, a) },
  { seq: [c, d, c, d], ans: c, wrong: pickWrong(c, d) },
  { seq: [a, b, c, d, a], ans: b, wrong: pickWrong(b, d) },
];

// 15 Pattern Games — 12 puzzles each (180 puzzles total)
const PATTERN_RAW: Array<{
  title: string;
  subtitle: string;
  curriculum: 'Montessori' | 'Reggio Emilia' | 'EYFS';
  ageLabel: '1–3 th' | '2–4 th' | '3–5 th';
  seqs: SeqItem[];
}> = [
  { title: 'Pola Pelangi AB #1', subtitle: 'Hijau dan oranye bergantian seru', curriculum: 'Montessori', ageLabel: '1–3 th', seqs: makePatternSet(TOKENS.tealCircle, TOKENS.orangeCircle, TOKENS.yellowStar, TOKENS.blueTri) },
  { title: 'Pola Bintang & Kotak', subtitle: 'Amati urutan bintang lalu kotak', curriculum: 'Montessori', ageLabel: '2–4 th', seqs: makePatternSet(TOKENS.yellowStar, TOKENS.coralSquare, TOKENS.blueTri, TOKENS.tealCircle) },
  { title: 'Pola Langit & Daun', subtitle: 'Biru segitiga dan hijau bulat', curriculum: 'EYFS', ageLabel: '2–4 th', seqs: makePatternSet(TOKENS.blueTri, TOKENS.tealCircle, TOKENS.pinkStar, TOKENS.yellowStar) },
  { title: 'Pola Bunga Taman', subtitle: 'Pink bintang dan ungu belah', curriculum: 'Reggio Emilia', ageLabel: '2–4 th', seqs: makePatternSet(TOKENS.pinkStar, TOKENS.purpleDiamond, TOKENS.limeCircle, TOKENS.orangeCircle) },
  { title: 'Pola AAB Hijau Muda', subtitle: 'Dua bulat muda lalu satu bintang', curriculum: 'Montessori', ageLabel: '3–5 th', seqs: makePatternSet(TOKENS.limeCircle, TOKENS.yellowStar, TOKENS.coralSquare, TOKENS.tealCircle) },
  { title: 'Pola AAB Oranye', subtitle: 'Dua oranye lalu satu biru', curriculum: 'Montessori', ageLabel: '3–5 th', seqs: makePatternSet(TOKENS.orangeCircle, TOKENS.blueTri, TOKENS.pinkStar, TOKENS.purpleDiamond) },
  { title: 'Pola ABB Ceria', subtitle: 'Satu hijau diikuti dua kuning', curriculum: 'EYFS', ageLabel: '3–5 th', seqs: makePatternSet(TOKENS.tealCircle, TOKENS.yellowStar, TOKENS.coralSquare, TOKENS.limeCircle) },
  { title: 'Pola ABC 3 Warna', subtitle: 'Urutan tiga warna berputar', curriculum: 'Montessori', ageLabel: '3–5 th', seqs: makePatternSet(TOKENS.coralSquare, TOKENS.blueTri, TOKENS.purpleDiamond, TOKENS.yellowStar) },
  { title: 'Pola Kereta Bintang', subtitle: 'Gerbong bintang emas dan pink', curriculum: 'Reggio Emilia', ageLabel: '2–4 th', seqs: makePatternSet(TOKENS.yellowStar, TOKENS.pinkStar, TOKENS.tealCircle, TOKENS.orangeCircle) },
  { title: 'Pola Menara Bentuk', subtitle: 'Gabungan bulat, kotak, segitiga', curriculum: 'Montessori', ageLabel: '3–5 th', seqs: makePatternSet(TOKENS.tealCircle, TOKENS.coralSquare, TOKENS.blueTri, TOKENS.purpleDiamond) },
  { title: 'Pola Gelombang Laut', subtitle: 'Biru dan hijau berirama tenang', curriculum: 'Reggio Emilia', ageLabel: '1–3 th', seqs: makePatternSet(TOKENS.blueTri, TOKENS.limeCircle, TOKENS.tealCircle, TOKENS.purpleDiamond) },
  { title: 'Pola Taman Malam', subtitle: 'Ungu dan kuning seperti bintang', curriculum: 'EYFS', ageLabel: '2–4 th', seqs: makePatternSet(TOKENS.purpleDiamond, TOKENS.yellowStar, TOKENS.blueTri, TOKENS.pinkStar) },
  { title: 'Pola Pesta Kue', subtitle: 'Coral kotak dan bulat oranye', curriculum: 'EYFS', ageLabel: '1–3 th', seqs: makePatternSet(TOKENS.coralSquare, TOKENS.orangeCircle, TOKENS.yellowStar, TOKENS.limeCircle) },
  { title: 'Pola ABC Kebun', subtitle: 'Hijau muda, pink, dan ungu', curriculum: 'Reggio Emilia', ageLabel: '3–5 th', seqs: makePatternSet(TOKENS.limeCircle, TOKENS.pinkStar, TOKENS.purpleDiamond, TOKENS.yellowStar) },
  { title: 'Pola Campuran Ahli', subtitle: 'Tantangan seru urutan bentuk', curriculum: 'Montessori', ageLabel: '3–5 th', seqs: makePatternSet(TOKENS.coralSquare, TOKENS.yellowStar, TOKENS.tealCircle, TOKENS.blueTri) },
];

type RawPair = { label: string; color: string; tag: string; objectKind?: ColorObjectKind };

const pairList = (items: RawPair[]) =>
  items.map((it, idx) => ({ id: `m${idx + 1}`, ...it }));

// 10 Calm Memory Flip Themes — 12 unique pairs each (played as 4 gentle rounds × 3 pairs)
const MEMORY_RAW: Array<{
  title: string;
  subtitle: string;
  curriculum: 'Montessori' | 'Reggio Emilia' | 'EYFS';
  ageLabel: '1–3 th' | '2–4 th' | '3–5 th';
  pairs: Array<{ id: string; label: string; color: string; tag: string; objectKind?: ColorObjectKind }>;
}> = [
  {
    title: 'Memori Buah Manis',
    subtitle: '4 ronde buah segar kembar',
    curriculum: 'Montessori',
    ageLabel: '1–3 th',
    pairs: pairList([
      { label: 'Apel', color: '#D95D4C', tag: 'Apl', objectKind: 'apple' },
      { label: 'Jeruk', color: '#F4A261', tag: 'Jrk', objectKind: 'orange' },
      { label: 'Anggur', color: '#7D6A9E', tag: 'Agr', objectKind: 'grapes' },
      { label: 'Pir', color: '#84B84D', tag: 'Pir', objectKind: 'pear' },
      { label: 'Pisang', color: '#E9C46A', tag: 'Psg' },
      { label: 'Semangka', color: '#D95D4C', tag: 'Smg' },
      { label: 'Mangga', color: '#F4A261', tag: 'Mgg' },
      { label: 'Lemon', color: '#E9C46A', tag: 'Lmn' },
      { label: 'Kurma', color: '#9C6B43', tag: 'Krm' },
      { label: 'Belimbing', color: '#D4A024', tag: 'Blb' },
      { label: 'Jeruk Nipis', color: '#84B84D', tag: 'Jnp' },
      { label: 'Madu', color: '#E9A825', tag: 'Mdu' },
    ]),
  },
  {
    title: 'Memori Cuaca Langit',
    subtitle: '4 ronde benda langit tenang',
    curriculum: 'Reggio Emilia',
    ageLabel: '1–3 th',
    pairs: pairList([
      { label: 'Matahari', color: '#E9C46A', tag: 'Mth', objectKind: 'sun' },
      { label: 'Awan', color: '#7BC4E2', tag: 'Awn', objectKind: 'cloud' },
      { label: 'Hujan', color: '#4B82A8', tag: 'Hjn', objectKind: 'drop' },
      { label: 'Bintang', color: '#D4A024', tag: 'Btg', objectKind: 'star' },
      { label: 'Pelangi', color: '#E07A9A', tag: 'Plg' },
      { label: 'Bulan', color: '#7D6A9E', tag: 'Bln' },
      { label: 'Payung', color: '#4B82A8', tag: 'Pyg', objectKind: 'umbrella' },
      { label: 'Topi', color: '#2F3E46', tag: 'Tpi', objectKind: 'hat' },
      { label: 'Petir', color: '#D4A024', tag: 'Ptr' },
      { label: 'Salju', color: '#7BC4E2', tag: 'Slj' },
      { label: 'Kipas', color: '#2A9D8F', tag: 'Kps' },
      { label: 'Kacamata', color: '#4B82A8', tag: 'Kcm' },
    ]),
  },
  {
    title: 'Memori Taman Hijau',
    subtitle: '4 ronde pasangan alam & taman',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    pairs: pairList([
      { label: 'Daun', color: '#2A9D8F', tag: 'Dn', objectKind: 'leaf' },
      { label: 'Bunga', color: '#E07A9A', tag: 'Bng', objectKind: 'flower' },
      { label: 'Pir', color: '#84B84D', tag: 'Pir', objectKind: 'pear' },
      { label: 'Kupu-kupu', color: '#E07A9A', tag: 'Kpu' },
      { label: 'Lebah', color: '#E9C46A', tag: 'Lbh' },
      { label: 'Siput', color: '#9C6B43', tag: 'Spt' },
      { label: 'Pohon', color: '#2A9D8F', tag: 'Phn' },
      { label: 'Biji', color: '#84B84D', tag: 'Bji' },
      { label: 'Batu', color: '#8C9AA1', tag: 'Btu', objectKind: 'pebble' },
      { label: 'Katak', color: '#48A868', tag: 'Ktk' },
      { label: 'Ayunan', color: '#F4A261', tag: 'Ayn' },
      { label: 'Semut', color: '#9C6B43', tag: 'Smt' },
    ]),
  },
  {
    title: 'Memori Camilan Sore',
    subtitle: '4 ronde makanan dapur enak',
    curriculum: 'EYFS',
    ageLabel: '2–4 th',
    pairs: pairList([
      { label: 'Biskuit', color: '#9C6B43', tag: 'Bsk', objectKind: 'cookie' },
      { label: 'Apel', color: '#D95D4C', tag: 'Apl', objectKind: 'apple' },
      { label: 'Jeruk', color: '#F4A261', tag: 'Jrk', objectKind: 'orange' },
      { label: 'Keju', color: '#E9C46A', tag: 'Kju' },
      { label: 'Wortel', color: '#F4A261', tag: 'Wrt' },
      { label: 'Brokoli', color: '#2A9D8F', tag: 'Brk' },
      { label: 'Pisang', color: '#E9C46A', tag: 'Psg' },
      { label: 'Sup Hangat', color: '#D96B52', tag: 'Sup' },
      { label: 'Madu', color: '#E9A825', tag: 'Mdu' },
      { label: 'Anggur', color: '#7D6A9E', tag: 'Agr', objectKind: 'grapes' },
      { label: 'Teh Hangat', color: '#9C6B43', tag: 'Teh' },
      { label: 'Pizza', color: '#F4A261', tag: 'Pzz' },
    ]),
  },
  {
    title: 'Memori Hewan Ternak',
    subtitle: '4 ronde teman hewan lucu',
    curriculum: 'EYFS',
    ageLabel: '2–4 th',
    pairs: pairList([
      { label: 'Kucing', color: '#F4A261', tag: 'Kcg' },
      { label: 'Bebek', color: '#E9C46A', tag: 'Bbk' },
      { label: 'Sapi', color: '#2A9D8F', tag: 'Spi' },
      { label: 'Anjing', color: '#9C6B43', tag: 'Ajg' },
      { label: 'Ayam', color: '#D96B52', tag: 'Aym' },
      { label: 'Domba', color: '#8C9AA1', tag: 'Dmb' },
      { label: 'Kambing', color: '#7D6A9E', tag: 'Kmb' },
      { label: 'Kuda', color: '#7A4F30', tag: 'Kda' },
      { label: 'Kelinci', color: '#E07A9A', tag: 'Klc' },
      { label: 'Burung', color: '#4B82A8', tag: 'Brg' },
      { label: 'Katak', color: '#48A868', tag: 'Ktk' },
      { label: 'Lebah', color: '#E9C46A', tag: 'Lbh' },
    ]),
  },
  {
    title: 'Memori Hewan Laut',
    subtitle: '4 ronde penghuni samudra',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    pairs: pairList([
      { label: 'Paus', color: '#4B82A8', tag: 'Pus' },
      { label: 'Gurita', color: '#7D6A9E', tag: 'Grt' },
      { label: 'Kepiting', color: '#D96B52', tag: 'Kpt' },
      { label: 'Ikan', color: '#2A9D8F', tag: 'Ikn' },
      { label: 'Kura-kura', color: '#48A868', tag: 'Krk' },
      { label: 'Lumba-lumba', color: '#7BC4E2', tag: 'Lmb' },
      { label: 'Penguin', color: '#264653', tag: 'Png' },
      { label: 'Kapal', color: '#4B82A8', tag: 'Kpl' },
      { label: 'Ombak', color: '#7BC4E2', tag: 'Omb' },
      { label: 'Bintang', color: '#E9C46A', tag: 'Btg', objectKind: 'star' },
      { label: 'Batu', color: '#8C9AA1', tag: 'Btu', objectKind: 'pebble' },
      { label: 'Air', color: '#4B82A8', tag: 'Air', objectKind: 'drop' },
    ]),
  },
  {
    title: 'Memori Perlengkapan',
    subtitle: '4 ronde benda sekitar rumah',
    curriculum: 'Montessori',
    ageLabel: '3–5 th',
    pairs: pairList([
      { label: 'Topi', color: '#2F3E46', tag: 'Tpi', objectKind: 'hat' },
      { label: 'Payung', color: '#7BC4E2', tag: 'Pyg', objectKind: 'umbrella' },
      { label: 'Batu', color: '#8C9AA1', tag: 'Btu', objectKind: 'pebble' },
      { label: 'Sepatu', color: '#9C6B43', tag: 'Spt' },
      { label: 'Baju', color: '#4B82A8', tag: 'Bju' },
      { label: 'Kacamata', color: '#7D6A9E', tag: 'Kcm' },
      { label: 'Handuk', color: '#2A9D8F', tag: 'Hdk' },
      { label: 'Bantal', color: '#E07A9A', tag: 'Btl' },
      { label: 'Selimut', color: '#7D6A9E', tag: 'Slm' },
      { label: 'Sendok', color: '#F4A261', tag: 'Sdk' },
      { label: 'Piring', color: '#4B82A8', tag: 'Prg' },
      { label: 'Buku', color: '#D4A024', tag: 'Bku' },
    ]),
  },
  {
    title: 'Memori Bintang Cerah',
    subtitle: '4 ronde fokus warna hangat',
    curriculum: 'Montessori',
    ageLabel: '1–3 th',
    pairs: pairList([
      { label: 'Bintang', color: '#D4A024', tag: 'Btg', objectKind: 'star' },
      { label: 'Matahari', color: '#E9C46A', tag: 'Mth', objectKind: 'sun' },
      { label: 'Bunga', color: '#E07A9A', tag: 'Bng', objectKind: 'flower' },
      { label: 'Balon', color: '#E07A9A', tag: 'Bln' },
      { label: 'Apel', color: '#D95D4C', tag: 'Apl', objectKind: 'apple' },
      { label: 'Jeruk', color: '#F4A261', tag: 'Jrk', objectKind: 'orange' },
      { label: 'Pelangi', color: '#E07A9A', tag: 'Plg' },
      { label: 'Lampu', color: '#E9C46A', tag: 'Lmp' },
      { label: 'Kupu-kupu', color: '#F4A261', tag: 'Kpu' },
      { label: 'Biskuit', color: '#9C6B43', tag: 'Bsk', objectKind: 'cookie' },
      { label: 'Madu', color: '#E9A825', tag: 'Mdu' },
      { label: 'Bulan', color: '#7D6A9E', tag: 'Bln' },
    ]),
  },
  {
    title: 'Memori Transportasi',
    subtitle: '4 ronde kendaraan favorit',
    curriculum: 'EYFS',
    ageLabel: '3–5 th',
    pairs: pairList([
      { label: 'Mobil', color: '#D96B52', tag: 'Mbl' },
      { label: 'Pesawat', color: '#4B82A8', tag: 'Psw' },
      { label: 'Sepeda', color: '#2A9D8F', tag: 'Spd' },
      { label: 'Bus', color: '#F4A261', tag: 'Bus' },
      { label: 'Kereta', color: '#7D6A9E', tag: 'Krt' },
      { label: 'Kapal', color: '#2A9D8F', tag: 'Kpl' },
      { label: 'Helikopter', color: '#4B82A8', tag: 'Hlk' },
      { label: 'Becak', color: '#E9C46A', tag: 'Bck' },
      { label: 'Roda', color: '#2F3E46', tag: 'Rda' },
      { label: 'Pilot', color: '#4B82A8', tag: 'Plt' },
      { label: 'Sopir', color: '#D96B52', tag: 'Spr' },
      { label: 'Klakson', color: '#F4A261', tag: 'Klk' },
    ]),
  },
  {
    title: 'Memori Perasaan',
    subtitle: '4 ronde kata emosi positif',
    curriculum: 'Reggio Emilia',
    ageLabel: '3–5 th',
    pairs: pairList([
      { label: 'Senang', color: '#E9C46A', tag: 'Sng' },
      { label: 'Tenang', color: '#2A9D8F', tag: 'Tng' },
      { label: 'Sayang', color: '#E07A9A', tag: 'Syg' },
      { label: 'Ceria', color: '#F4A261', tag: 'Cra' },
      { label: 'Peluk', color: '#E07A9A', tag: 'Plk' },
      { label: 'Maaf', color: '#7D6A9E', tag: 'Maf' },
      { label: 'Terima kasih', color: '#2A9D8F', tag: 'Tks' },
      { label: 'Tolong', color: '#F4A261', tag: 'Tlg' },
      { label: 'Ramah', color: '#E9C46A', tag: 'Rmh' },
      { label: 'Sedih', color: '#4B82A8', tag: 'Sdh' },
      { label: 'Mengantuk', color: '#7D6A9E', tag: 'Ngt' },
      { label: 'Terkejut', color: '#D96B52', tag: 'Kgt' },
    ]),
  },
];

type ActionStepRaw = { title: string; instruction: string; seconds: number };

// Helper to craft a complete, warm 10-step co-play sequence from a theme's core moves
const expandAction = (
  core: [ActionStepRaw, ActionStepRaw, ActionStepRaw],
  extras: [ActionStepRaw, ActionStepRaw, ActionStepRaw, ActionStepRaw, ActionStepRaw, ActionStepRaw, ActionStepRaw]
): ActionStepRaw[] => [core[0], core[1], extras[0], extras[1], extras[2], extras[3], extras[4], extras[5], extras[6], core[2]];

// 20 Interactive Co-Play Action & Rhythm Games — 10 steps each (200 steps total)
const ACTION_RAW: Array<{
  title: string;
  subtitle: string;
  curriculum: 'Montessori' | 'Reggio Emilia' | 'EYFS';
  ageLabel: '1–3 th' | '2–4 th' | '3–5 th';
  tip: string;
  steps: ActionStepRaw[];
}> = [
  {
    title: 'Lompat Katak Ceria',
    subtitle: 'Latih otot kaki & keseimbangan',
    curriculum: 'EYFS',
    ageLabel: '1–3 th',
    tip: 'Bermain di atas karpet empuk.',
    steps: expandAction(
      [
        { title: 'Jongkok Kecil', instruction: 'Jongkok seperti katak di atas daun.', seconds: 5 },
        { title: 'Lompat Tinggi!', instruction: 'Lompat ke depan sambil bilang kwak-kwak!', seconds: 8 },
        { title: 'Tarik Napas', instruction: 'Duduk tenang dan tepuk tangan pelan.', seconds: 5 },
      ],
      [
        { title: 'Lompat Kiri', instruction: 'Lompat satu langkah ke arah kiri.', seconds: 6 },
        { title: 'Lompat Kanan', instruction: 'Lompat satu langkah ke arah kanan.', seconds: 6 },
        { title: 'Putar Badan', instruction: 'Putar pelan seperti katak cari daun.', seconds: 5 },
        { title: 'Jongkok Diam', instruction: 'Diam manis tiga detik sebelum melompat.', seconds: 4 },
        { title: 'Lompat Ganda', instruction: 'Lompat dua kali kecil: kwak, kwak!', seconds: 7 },
        { title: 'Tepuk Lutut', instruction: 'Tepuk lutut sambil tersenyum lebar.', seconds: 5 },
        { title: 'Tos Bunda', instruction: 'Berikan tos tinggi ke Ayah atau Bunda!', seconds: 4 },
      ]
    ),
  },
  {
    title: 'Pose Pohon Tenang',
    subtitle: 'Keseimbangan satu kaki ringan',
    curriculum: 'Montessori',
    ageLabel: '3–5 th',
    tip: 'Orang tua bisa pegang tangan si kecil.',
    steps: expandAction(
      [
        { title: 'Akar Kuat', instruction: 'Berdiri tegak, tempel kedua kaki di lantai.', seconds: 5 },
        { title: 'Cabang Tinggi', instruction: 'Angkat satu kaki dan kedua tangan ke atas.', seconds: 8 },
        { title: 'Angin Berhembus', instruction: 'Goyangkan lengan lembut kiri dan kanan.', seconds: 6 },
      ],
      [
        { title: 'Ganti Kaki', instruction: 'Sekarang angkat kaki satunya dengan seimbang.', seconds: 8 },
        { title: 'Daun Bergoyang', instruction: 'Gerakkan jari tangan seperti daun tertiup.', seconds: 6 },
        { title: 'Pohon Tinggi', instruction: 'Jinjit sedikit sambil angkat tangan lebih tinggi.', seconds: 6 },
        { title: 'Pohon Kecil', instruction: 'Bungkukkan badan membentuk tunas mungil.', seconds: 5 },
        { title: 'Mekar Kembali', instruction: 'Berdiri pelan membuka tangan lebar-lebar.', seconds: 6 },
        { title: 'Dengar Angin', instruction: 'Pejamkan mata tiga detik, dengarkan napas.', seconds: 5 },
        { title: 'Tepuk Bahu', instruction: 'Tepuk bahu sendiri tanda kamu hebat!', seconds: 4 },
      ]
    ),
  },
  {
    title: 'Napas Kupu-Kupu',
    subtitle: 'Teknik menenangkan emosi',
    curriculum: 'Montessori',
    ageLabel: '2–4 th',
    tip: 'Cocok dilakukan sebelum tidur siang.',
    steps: expandAction(
      [
        { title: 'Tarik Napas', instruction: 'Tarik napas pelan lewat hidung, angkat bahu.', seconds: 4 },
        { title: 'Kepak Sayap', instruction: 'Hembuskan perlahan sambil gerakkan siku.', seconds: 5 },
        { title: 'Senyum Lembut', instruction: 'Peluk diri sendiri dengan rasa nyaman.', seconds: 5 },
      ],
      [
        { title: 'Cium Bunga', instruction: 'Pura-pura mencium bunga wangi di tangan.', seconds: 5 },
        { title: 'Tiup Awan', instruction: 'Tiup pelan udara seolah menggerakkan awan.', seconds: 5 },
        { title: 'Sayap Lebar', instruction: 'Rentangkan tangan perlahan lalu tutup lagi.', seconds: 6 },
        { title: 'Tangan di Perut', instruction: 'Rasakan perut mengembang saat menarik napas.', seconds: 6 },
        { title: 'Bahu Rileks', instruction: 'Turunkan kedua bahu supaya terasa ringan.', seconds: 5 },
        { title: 'Napas Pelangi', instruction: 'Tarik napas sambil bayangkan warna favorit.', seconds: 6 },
        { title: 'Suara Lembut', instruction: 'Ucapkan "Aku tenang" dengan suara pelan.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Tepuk Ritme 1-2-3',
    subtitle: 'Mendengar dan meniru tempo',
    curriculum: 'EYFS',
    ageLabel: '1–3 th',
    tip: 'Ganti cepat & pelan biar makin seru.',
    steps: expandAction(
      [
        { title: 'Tepuk Pelan', instruction: 'Tepuk tangan pelan tiga kali: prok, prok, prok.', seconds: 6 },
        { title: 'Tepuk Lutut', instruction: 'Ketuk lutut kiri dan kanan bergantian.', seconds: 6 },
        { title: 'Hore Bersama', instruction: 'Angkat tangan ke atas sambil bilang hore!', seconds: 4 },
      ],
      [
        { title: 'Tepuk Cepat', instruction: 'Tepuk tangan cepat mengikuti hitungan 1 sampai 5.', seconds: 6 },
        { title: 'Tepuk Bahu', instruction: 'Silangkan tangan lalu tepuk bahu pelan.', seconds: 5 },
        { title: 'Hentak Kaki', instruction: 'Hentakkan kaki kiri lalu kanan: dug, dug!', seconds: 6 },
        { title: 'Tepuk Tinggi', instruction: 'Tepuk tangan tinggi di atas kepala.', seconds: 5 },
        { title: 'Tepuk Rendah', instruction: 'Tepuk tangan pelan dekat lutut.', seconds: 5 },
        { title: 'Pola Campur', instruction: 'Tepuk tangan sekali lalu tepuk lutut dua kali.', seconds: 7 },
        { title: 'Tepuk Bisik', instruction: 'Tepuk hanya dua jari tanpa bersuara keras.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Patung Beku Ceria',
    subtitle: 'Melatih kontrol gerak & fokus',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    tip: 'Pakai hitungan suara Ayah atau Bunda.',
    steps: expandAction(
      [
        { title: 'Goyang Bebas', instruction: 'Putar bahu dan goyang tangan mengikuti irama.', seconds: 7 },
        { title: 'Beku!', instruction: 'Berhenti diam seperti patung selama lima detik!', seconds: 5 },
        { title: 'Cair Kembali', instruction: 'Senyum lebar dan lompat kecil sekali.', seconds: 4 },
      ],
      [
        { title: 'Patung Senang', instruction: 'Berhenti diam dengan pose wajah paling ceria.', seconds: 5 },
        { title: 'Goyang Kaki', instruction: 'Ayunkan kaki kanan dan kiri sambil tertawa.', seconds: 6 },
        { title: 'Patung Kucing', instruction: 'Diam dengan gaya cakar kucing lucu.', seconds: 5 },
        { title: 'Putar Pelan', instruction: 'Berputar satu kali pelan di tempat.', seconds: 5 },
        { title: 'Patung Bintang', instruction: 'Buka lengan dan kaki lebar seperti bintang!', seconds: 5 },
        { title: 'Jalan Pelan', instruction: 'Melangkah lambat mengelilingi karpet.', seconds: 6 },
        { title: 'Tepuk Akhir', instruction: 'Berhenti manis dan beri tepuk tangan!', seconds: 4 },
      ]
    ),
  },
  {
    title: 'Jalan Jinjit Kucing',
    subtitle: 'Menguatkan telapak & fokus',
    curriculum: 'Montessori',
    ageLabel: '2–4 th',
    tip: 'Ukur jarak 3 meter di ruang tamu.',
    steps: expandAction(
      [
        { title: 'Langkah Pelan', instruction: 'Jalan berjinjit tanpa suara seperti kucing.', seconds: 8 },
        { title: 'Belok Kiri', instruction: 'Putar badan pelan menuju sofa atau pintu.', seconds: 6 },
        { title: 'Meong Lembut', instruction: 'Duduk santai lalu ucapkan meong!', seconds: 4 },
      ],
      [
        { title: 'Belok Kanan', instruction: 'Lanjut berjinjit pelan berbelok ke kanan.', seconds: 6 },
        { title: 'Regang Kucing', instruction: 'Lengkungkan punggung seperti kucing bangun tidur.', seconds: 6 },
        { title: 'Jinjit Mundur', instruction: 'Coba mundur dua langkah kecil dengan hati-hati.', seconds: 6 },
        { title: 'Diam Mengintip', instruction: 'Berhenti sebentar sambil menoleh kiri kanan.', seconds: 5 },
        { title: 'Usap Kumis', instruction: 'Usap pipi pelan seperti kucing merapikan kumis.', seconds: 5 },
        { title: 'Lompat Halus', instruction: 'Lompat sangat lembut mendarat tanpa bunyi.', seconds: 5 },
        { title: 'Tidur Kucing', instruction: 'Lingkarkan badan pelan pura-pura mengantuk.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Gajah Mengayun Belalai',
    subtitle: 'Gerak besar penuh tawa',
    curriculum: 'Reggio Emilia',
    ageLabel: '1–3 th',
    tip: 'Satukan dua lengan ke depan.',
    steps: expandAction(
      [
        { title: 'Langkah Berat', instruction: 'Hentakkan kaki perlahan: duum, duum!', seconds: 6 },
        { title: 'Ayun Belalai', instruction: 'Ayunkan lengan dari kiri ke kanan.', seconds: 7 },
        { title: 'Suara Gajah', instruction: 'Angkat tangan tinggi sambil bilang preeet!', seconds: 4 },
      ],
      [
        { title: 'Belalai Minum', instruction: 'Bungkukkan lengan menyentuh lantai lalu angkat.', seconds: 6 },
        { title: 'Telinga Lebar', instruction: 'Tempel tangan di samping kepala lalu kepakkan.', seconds: 6 },
        { title: 'Putar Gajah', instruction: 'Berputar pelan dengan langkah besar.', seconds: 6 },
        { title: 'Raih Daun', instruction: 'Angkat belalai tinggi memetik daun pohon.', seconds: 6 },
        { title: 'Semprot Air', instruction: 'Ayunkan tangan ke depan seperti main air.', seconds: 5 },
        { title: 'Langkah Mundur', instruction: 'Mundur tiga langkah besar pelan-pelan.', seconds: 6 },
        { title: 'Duduk Santai', instruction: 'Duduk tenang dan tepuk paha perlahan.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Senam Jari Laba-Laba',
    subtitle: 'Persiapan motorik halus menulis',
    curriculum: 'Montessori',
    ageLabel: '1–3 th',
    tip: 'Bagus juga untuk di mobil.',
    steps: expandAction(
      [
        { title: 'Buka Tutup', instruction: 'Buka semua jari lebar lalu kepalkan pelan.', seconds: 6 },
        { title: 'Naik Turun', instruction: 'Rambatkan jari dari lutut ke bahu.', seconds: 6 },
        { title: 'Hujan Rintik', instruction: 'Ketuk pelan telapak tangan seperti gerimis.', seconds: 5 },
      ],
      [
        { title: 'Jari Menari', instruction: 'Gerakkan setiap jari satu per satu di udara.', seconds: 6 },
        { title: 'Cubitan Kecil', instruction: 'Tempelkan ibu jari dengan telunjuk bergantian.', seconds: 6 },
        { title: 'Putar Pergelangan', instruction: 'Putar kedua pergelangan tangan melingkar.', seconds: 5 },
        { title: 'Bintang Jari', instruction: 'Rentangkan jari sekeras mungkin seperti bintang.', seconds: 5 },
        { title: 'Jalan di Meja', instruction: 'Jalankan ujung jari di paha seperti laba-laba.', seconds: 6 },
        { title: 'Tepuk Jari', instruction: 'Pertemukan ujung jari kanan dan kiri.', seconds: 5 },
        { title: 'Istirahat Tangan', instruction: 'Letakkan telapak tangan rileks di atas paha.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Berburu Benda Merah',
    subtitle: 'Misi observasi cepat di rumah',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    tip: 'Pastikan benda aman dijangkau.',
    steps: expandAction(
      [
        { title: 'Lihat Sekitar', instruction: 'Tengok kanan dan kiri mencari benda merah.', seconds: 8 },
        { title: 'Bawa Kemari', instruction: 'Pegang satu benda merah lalu tunjukkan.', seconds: 8 },
        { title: 'Sebut Namanya', instruction: 'Ucapkan nama benda itu dengan bangga!', seconds: 5 },
      ],
      [
        { title: 'Cari Warna Kedua', instruction: 'Temukan satu benda merah lain yang berbeda.', seconds: 8 },
        { title: 'Sentuh Tekstur', instruction: 'Rasakan benda itu keras atau lembut.', seconds: 6 },
        { title: 'Hitung Bersama', instruction: 'Hitung benda merah yang sudah ditemukan.', seconds: 5 },
        { title: 'Bandingkan Ukuran', instruction: 'Mana yang lebih besar dan mana yang kecil?', seconds: 6 },
        { title: 'Sebut Bentuk', instruction: 'Apakah bentuknya bulat, kotak, atau segitiga?', seconds: 6 },
        { title: 'Bilang Red', instruction: 'Ucapkan bersama: Merah dalam Bahasa Inggris adalah Red!', seconds: 5 },
        { title: 'Kembalikan Rapi', instruction: 'Letakkan benda merah kembali ke tempat semula.', seconds: 6 },
      ]
    ),
  },
  {
    title: 'Berburu Benda Biru',
    subtitle: 'Pengenalan warna langsung nyata',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    tip: 'Ajak anak membandingkan biru muda/tua.',
    steps: expandAction(
      [
        { title: 'Cari Biru', instruction: 'Temukan benda berwarna biru di ruangan.', seconds: 8 },
        { title: 'Sentuh Tekstur', instruction: 'Rasakan apakah permukaannya halus atau kasar.', seconds: 6 },
        { title: 'Kembalikan Rapi', instruction: 'Letakkan lagi ke tempat semula.', seconds: 6 },
      ],
      [
        { title: 'Cari Biru Kedua', instruction: 'Temukan satu lagi benda biru yang berbeda.', seconds: 8 },
        { title: 'Muda atau Tua', instruction: 'Lihat apakah warnanya biru muda atau biru tua.', seconds: 6 },
        { title: 'Ketuk Pelan', instruction: 'Ketuk lembut benda biru, bagaimana bunyinya?', seconds: 5 },
        { title: 'Ukur dengan Tangan', instruction: 'Lebih besar atau lebih kecil dari telapak tangan?', seconds: 6 },
        { title: 'Bilang Blue', instruction: 'Ucapkan bersama: Biru dalam Bahasa Inggris adalah Blue!', seconds: 5 },
        { title: 'Cari di Baju', instruction: 'Apakah ada warna biru di baju atau karpet?', seconds: 6 },
        { title: 'Tepuk Senang', instruction: 'Berikan tepuk tangan untuk penemu hebat!', seconds: 4 },
      ]
    ),
  },
  {
    title: 'Terbang Seperti Pesawat',
    subtitle: 'Koordinasi lengan & postur',
    curriculum: 'EYFS',
    ageLabel: '1–3 th',
    tip: 'Pastikan area bebas barang tajam.',
    steps: expandAction(
      [
        { title: 'Bentang Sayap', instruction: 'Rentangkan kedua lengan ke samping lebar.', seconds: 5 },
        { title: 'Miring Kanan Kiri', instruction: 'Condongkan tubuh lembut seperti pesawat belok.', seconds: 8 },
        { title: 'Mendarat Aman', instruction: 'Turunkan lengan dan berlutut pelan.', seconds: 5 },
      ],
      [
        { title: 'Mesin Menyala', instruction: 'Buat suara lembut: wuuush, pesawat siap!', seconds: 5 },
        { title: 'Terbang Naik', instruction: 'Berdiri jinjit sambil menengadah sedikit.', seconds: 6 },
        { title: 'Lewat Awan', instruction: 'Jalan memutar pelan menghindari awan.', seconds: 7 },
        { title: 'Belok Lingkaran', instruction: 'Buat putaran besar mengelilingi karpet.', seconds: 7 },
        { title: 'Miring Kanan', instruction: 'Miringkan bahu kanan ke bawah dengan seimbang.', seconds: 5 },
        { title: 'Miring Kiri', instruction: 'Miringkan bahu kiri ke bawah dengan seimbang.', seconds: 5 },
        { title: 'Turun Pelan', instruction: 'Perlambat langkah menuju tempat mendarat.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Penguin Goyang Lucu',
    subtitle: 'Keseimbangan samping sederhana',
    curriculum: 'EYFS',
    ageLabel: '1–3 th',
    tip: 'Lakukan bersama menghadap cermin.',
    steps: expandAction(
      [
        { title: 'Lengan Samping', instruction: 'Tempelkan tangan di samping tubuh.', seconds: 4 },
        { title: 'Goyang Kiri Kanan', instruction: 'Melangkah kecil bergoyang seperti penguin.', seconds: 8 },
        { title: 'Tepuk Perut', instruction: 'Tertawa kecil lalu tepuk tangan.', seconds: 4 },
      ],
      [
        { title: 'Kaki Rapat', instruction: 'Rapikan kedua tumit dan buka ujung kaki.', seconds: 4 },
        { title: 'Langkah Maju', instruction: 'Goyang maju empat langkah kecil yang lucu.', seconds: 6 },
        { title: 'Langkah Mundur', instruction: 'Goyang mundur pelan sambil jaga seimbang.', seconds: 6 },
        { title: 'Seluncur Es', instruction: 'Pura-pura meluncur pelan dengan tangan terbuka.', seconds: 6 },
        { title: 'Makan Ikan', instruction: 'Gerakkan tangan seolah menangkap ikan kecil.', seconds: 5 },
        { title: 'Goyang Cepat', instruction: 'Goyang sedikit lebih cepat sambil tersenyum.', seconds: 6 },
        { title: 'Peluk Sayang', instruction: 'Peluk bahu supaya hangat di es dingin.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Regangkan Langit & Bumi',
    subtitle: 'Peregangan tubuh lembut pagi hari',
    curriculum: 'Montessori',
    ageLabel: '2–4 th',
    tip: 'Pas dilakukan setelah bangun tidur.',
    steps: expandAction(
      [
        { title: 'Raih Bintang', instruction: 'Angkat kedua tangan tinggi-tinggi ke atas.', seconds: 6 },
        { title: 'Sentuh Jari Kaki', instruction: 'Bungkukkan badan pelan menyentuh lutut/kaki.', seconds: 6 },
        { title: 'Berdiri Segar', instruction: 'Kembali tegak sambil menghela napas lega.', seconds: 5 },
      ],
      [
        { title: 'Sapa Matahari', instruction: 'Senyum menghadap cahaya pagi dengan tangan terbuka.', seconds: 5 },
        { title: 'Miring Kanan', instruction: 'Regangkan pinggang miring lembut ke kanan.', seconds: 6 },
        { title: 'Miring Kiri', instruction: 'Regangkan pinggang miring lembut ke kiri.', seconds: 6 },
        { title: 'Putar Bahu', instruction: 'Putar kedua bahu ke belakang perlahan.', seconds: 5 },
        { title: 'Geleng Kepala', instruction: 'Tengok kanan dan kiri pelan menyapa pagi.', seconds: 5 },
        { title: 'Peregangan Lebar', instruction: 'Rentangkan tangan membentuk huruf T lebar.', seconds: 5 },
        { title: 'Tarik Napas', instruction: 'Hembuskan napas panjang dengan bahu rileks.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Tebak Ekspresi Wajah',
    subtitle: 'Melatih empati lewat mimik',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    tip: 'Seru dimainkan berhadapan.',
    steps: expandAction(
      [
        { title: 'Wajah Senang', instruction: 'Buat senyum paling lebar dan mata berbinar!', seconds: 5 },
        { title: 'Wajah Kaget', instruction: 'Buka mulut bulat seperti huruf O!', seconds: 5 },
        { title: 'Wajah Ngantuk', instruction: 'Pejamkan mata sekejap dan peluk bantal.', seconds: 5 },
      ],
      [
        { title: 'Wajah Sedih', instruction: 'Turunkan ujung bibir sebentar lalu tersenyum lagi.', seconds: 5 },
        { title: 'Wajah Lucu', instruction: 'Gembungkan kedua pipi seperti ikan buntal!', seconds: 5 },
        { title: 'Wajah Ramah', instruction: 'Lambaikan tangan sambil menyapa Halo!', seconds: 5 },
        { title: 'Wajah Bangga', instruction: 'Tepuk dada lembut sambil tersenyum mantap.', seconds: 5 },
        { title: 'Wajah Tenang', instruction: 'Tarik napas lembut dan rilekskan dahi.', seconds: 5 },
        { title: 'Wajah Tertawa', instruction: 'Tertawa riang: ha-ha-ha bersama orang tua!', seconds: 5 },
        { title: 'Wajah Sayang', instruction: 'Kirim kecupan tangan dari jauh ke Bunda!', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Jalan Garis Lurus',
    subtitle: 'Konsentrasi ala Montessori',
    curriculum: 'Montessori',
    ageLabel: '3–5 th',
    tip: 'Gunakan sambungan ubin atau selotip.',
    steps: expandAction(
      [
        { title: 'Siap di Garis', instruction: 'Berdiri tepat di awal garis lurus lantai.', seconds: 4 },
        { title: 'Tumit ke Jari', instruction: 'Melangkah perlahan menjaga kaki di garis.', seconds: 10 },
        { title: 'Berhasil Sampai', instruction: 'Beri tos tinggi ke Ayah atau Bunda!', seconds: 4 },
      ],
      [
        { title: 'Tangan Rentang', instruction: 'Bentangkan lengan agar tubuh tetap seimbang.', seconds: 5 },
        { title: 'Mata Fokus', instruction: 'Lihat lurus ke ujung garis di depan.', seconds: 5 },
        { title: 'Putar Balik', instruction: 'Berputar hati-hati tanpa keluar dari garis.', seconds: 6 },
        { title: 'Jalan Kembali', instruction: 'Melangkah lagi menuju titik awal garis.', seconds: 8 },
        { title: 'Jinjit Garis', instruction: 'Coba tiga langkah berjinjit tepat di garis.', seconds: 6 },
        { title: 'Berhenti Diam', instruction: 'Diam seimbang satu kaki selama tiga detik.', seconds: 5 },
        { title: 'Tepuk Fokus', instruction: 'Berikan tepuk tangan untuk konsentrasimu!', seconds: 4 },
      ]
    ),
  },
  {
    title: 'Konser Tepuk & Kaki',
    subtitle: 'Musik tubuh tanpa alat',
    curriculum: 'EYFS',
    ageLabel: '2–4 th',
    tip: 'Boleh nyanyi lagu anak favorit.',
    steps: expandAction(
      [
        { title: 'Hentak Kaki', instruction: 'Hentakkan kaki bergantian: dug, dug!', seconds: 6 },
        { title: 'Tepuk Dada', instruction: 'Tepuk pelan dada mengikuti irama.', seconds: 6 },
        { title: 'Tutup Lagu', instruction: 'Tepuk tangan tiga kali dan bungkuk manis.', seconds: 5 },
      ],
      [
        { title: 'Tepuk Paha', instruction: 'Tepuk kedua paha lembut berirama cepat.', seconds: 6 },
        { title: 'Tepuk Tangan', instruction: 'Prok-prok mengikuti hitungan empat.', seconds: 5 },
        { title: 'Suara Drum', instruction: 'Ucapkan dung-dung sambil tepuk paha.', seconds: 6 },
        { title: 'Suara Pelan', instruction: 'Pukul jari pelan seperti musik bisik.', seconds: 5 },
        { title: 'Goyang Kepala', instruction: 'Anggukkan kepala ceria mengikuti lagu.', seconds: 5 },
        { title: 'Tepuk Cepat', instruction: 'Buat tepuk semangat semakin cepat!', seconds: 5 },
        { title: 'Nada Tenang', instruction: 'Perlambat irama menjadi musik pengantar tenang.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Pelukan Hangat Keluarga',
    subtitle: 'Menguatkan ikatan emosional',
    curriculum: 'Reggio Emilia',
    ageLabel: '1–3 th',
    tip: 'Sangat baik setelah waktu layar habis.',
    steps: expandAction(
      [
        { title: 'Siapkan Lengan', instruction: 'Rentangkan tangan selebar-lebarnya.', seconds: 4 },
        { title: 'Peluk Erat', instruction: 'Peluk Ayah, Bunda, atau boneka tersayang.', seconds: 8 },
        { title: 'Ucap Sayang', instruction: 'Bilang terima kasih sudah menemani main!', seconds: 5 },
      ],
      [
        { title: 'Peluk Kupu-Kupu', instruction: 'Silangkan lengan di bahu sendiri dengan lembut.', seconds: 6 },
        { title: 'Usap Punggung', instruction: 'Usap punggung orang tua pelan penuh sayang.', seconds: 6 },
        { title: 'Dengar Jantung', instruction: 'Tempelkan telinga sebentar mendengar detak hangat.', seconds: 6 },
        { title: 'Tos Cinta', instruction: 'Tempelkan telapak tangan berdua dengan lembut.', seconds: 5 },
        { title: 'Senyum Bersama', instruction: 'Saling menatap dan tersenyum paling manis.', seconds: 5 },
        { title: 'Ucap Maaf', instruction: 'Saling berbagi kata lembut yang menenangkan.', seconds: 5 },
        { title: 'Tarik Napas', instruction: 'Tarik napas bersama lalu hembuskan lega.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Tiru Suara Hujan',
    subtitle: 'Eksplorasi bunyi lembut ke keras',
    curriculum: 'Reggio Emilia',
    ageLabel: '2–4 th',
    tip: 'Ajak anak pejamkan mata sejenak.',
    steps: expandAction(
      [
        { title: 'Gerimis Halus', instruction: 'Gosok kedua telapak tangan: ssshhh...', seconds: 6 },
        { title: 'Hujan Deras', instruction: 'Tepuk paha pelan agak cepat.', seconds: 6 },
        { title: 'Cerah Kembali', instruction: 'Buka telapak tangan menghadap ke atas.', seconds: 5 },
      ],
      [
        { title: 'Satu Tetes', instruction: 'Jentikkan jari pelan satu kali: tik!', seconds: 5 },
        { title: 'Hujan Mulai', instruction: 'Ketuk dua jari di telapak tangan: tik-tik.', seconds: 6 },
        { title: 'Angin Bertiup', instruction: 'Tiup mulut pelan: wuuuush lembut.', seconds: 5 },
        { title: 'Petir Lembut', instruction: 'Hentakkan kaki sekali: duum!', seconds: 4 },
        { title: 'Hujan Reda', instruction: 'Kembali ketuk pelan di paha semakin lambat.', seconds: 6 },
        { title: 'Pelangi Muncul', instruction: 'Gambar lengkungan pelangi besar di udara.', seconds: 6 },
        { title: 'Matahari Terbit', instruction: 'Angkat kedua tangan membentuk bulatan hangat.', seconds: 5 },
      ]
    ),
  },
  {
    title: 'Lompat Bintang Mini',
    subtitle: 'Energi positif & ceria',
    curriculum: 'EYFS',
    ageLabel: '3–5 th',
    tip: 'Boleh diganti tepuk di tempat.',
    steps: expandAction(
      [
        { title: 'Posisi Siap', instruction: 'Rapatkan kaki dan turunkan tangan.', seconds: 4 },
        { title: 'Buka Bintang!', instruction: 'Lompat kecil membuka kaki dan tangan 3 kali.', seconds: 8 },
        { title: 'Tarik Napas', instruction: 'Tangan di perut, rasakan napas naik turun.', seconds: 6 },
      ],
      [
        { title: 'Lompat Kiri', instruction: 'Lompat ringan ke sisi kiri karpet.', seconds: 5 },
        { title: 'Lompat Kanan', instruction: 'Lompat ringan kembali ke sisi kanan.', seconds: 5 },
        { title: 'Tepuk Atas', instruction: 'Tepuk kedua tangan tinggi di atas kepala.', seconds: 5 },
        { title: 'Jongkok Kecil', instruction: 'Turun jongkok menjadi bintang mungil.', seconds: 5 },
        { title: 'Meledak Ceria', instruction: 'Berdiri lompat lebar sambil bilang Hore!', seconds: 6 },
        { title: 'Goyang Jari', instruction: 'Kedipkan jari-jari seperti bintang berkilau.', seconds: 5 },
        { title: 'Minum Air', instruction: 'Selesai main nanti jangan lupa minum air ya.', seconds: 4 },
      ]
    ),
  },
  {
    title: 'Berburu 3 Benda Lembut',
    subtitle: 'Sensorik taktil benda rumah',
    curriculum: 'Montessori',
    ageLabel: '1–3 th',
    tip: 'Contoh: handuk, bantal, selimut.',
    steps: expandAction(
      [
        { title: 'Cari Benda 1', instruction: 'Sentuh satu benda yang lembut di dekatmu.', seconds: 7 },
        { title: 'Cari Benda 2', instruction: 'Temukan benda lembut lainnya yang berbeda.', seconds: 7 },
        { title: 'Pilih Favorit', instruction: 'Mana yang paling nyaman dipeluk? Ceritakan!', seconds: 6 },
      ],
      [
        { title: 'Cari Benda 3', instruction: 'Ayo temukan satu benda lembut lagi!', seconds: 7 },
        { title: 'Usap Pipi', instruction: 'Tempelkan lembut di pipi, apakah nyaman?', seconds: 5 },
        { title: 'Bandingkan Keras', instruction: 'Sentuh lantai keras lalu benda lembut tadi.', seconds: 6 },
        { title: 'Sebut Warna', instruction: 'Sebutkan warna ketiga benda lembutmu!', seconds: 6 },
        { title: 'Hitung 1-2-3', instruction: 'Hitung bersama benda lembut yang terkumpul.', seconds: 5 },
        { title: 'Susun Rapi', instruction: 'Jejerkan rapi dari yang terbesar ke kecil.', seconds: 6 },
        { title: 'Kembalikan Rapi', instruction: 'Taruh kembali barang ke tempat asalnya.', seconds: 6 },
      ]
    ),
  },
];

export const ARENA_GAMES_PART_2: ArenaGame[] = [
  ...SORT_RAW.map((g, i): ArenaGame => {
    const id = `ag-${String(i + 41).padStart(3, '0')}`;
    const p = SORT_PALETTES[i % SORT_PALETTES.length];
    const colorsA = ['#2A9D8F', '#4B82A8', '#7D6A9E', '#1E756B', '#2D6285', '#5C4A7E'];
    const colorsB = ['#F4A261', '#D96B52', '#84B84D', '#D4A024', '#E07A9A', '#9C6B43'];
    // Interleave A and B items smoothly across all 12 items
    const items = g.itemsA.flatMap((labelA, idx) => [
      { id: `${id}-a${idx + 1}`, label: labelA, group: 'A' as const, color: colorsA[idx % colorsA.length] },
      { id: `${id}-b${idx + 1}`, label: g.itemsB[idx], group: 'B' as const, color: colorsB[idx % colorsB.length] },
    ]);
    return {
      id,
      title: g.title,
      subtitle: g.subtitle,
      category: 'sorting',
      curriculum: g.curriculum,
      ageLabel: g.ageLabel,
      audioSrc: `games/${id}.mp3`,
      ...p.card,
      groupA: { label: g.labelA, hint: g.hintA, bg: p.a.bg, text: p.a.text },
      groupB: { label: g.labelB, hint: g.hintB, bg: p.b.bg, text: p.b.text },
      items,
    };
  }),
  ...PATTERN_RAW.map((g, i): ArenaGame => {
    const id = `ag-${String(i + 56).padStart(3, '0')}`;
    const colors = [
      { accentBg: 'bg-[#E6F4F1]', accentText: 'text-[#1E756B]', swatchHex: '#2A9D8F' },
      { accentBg: 'bg-[#FCF5DE]', accentText: 'text-[#7F6111]', swatchHex: '#E9C46A' },
      { accentBg: 'bg-[#F2EEF8]', accentText: 'text-[#5C4A7E]', swatchHex: '#7D6A9E' },
    ];
    return {
      id,
      title: g.title,
      subtitle: g.subtitle,
      category: 'pattern',
      curriculum: g.curriculum,
      ageLabel: g.ageLabel,
      audioSrc: `games/${id}.mp3`,
      ...colors[i % colors.length],
      puzzles: g.seqs.map((s, si) => ({
        prompt: 'Lihat polanya, lalu pilih bentuk berikutnya:',
        sequence: s.seq,
        answer: s.ans,
        options: [s.ans, ...s.wrong].sort((a, b) => a.label.localeCompare(b.label)),
        audioSrc: `games/${id}-p${si + 1}.mp3`,
      })),
    };
  }),
  ...MEMORY_RAW.map((g, i): ArenaGame => {
    const id = `ag-${String(i + 71).padStart(3, '0')}`;
    const styles = [
      { accentBg: 'bg-[#FBECEF]', accentText: 'text-[#9F4562]', swatchHex: '#E07A9A' },
      { accentBg: 'bg-[#EBF4FA]', accentText: 'text-[#2D6285]', swatchHex: '#4B82A8' },
      { accentBg: 'bg-[#E6F4F1]', accentText: 'text-[#1E756B]', swatchHex: '#2A9D8F' },
    ];
    return {
      id,
      title: g.title,
      subtitle: g.subtitle,
      category: 'memory',
      curriculum: g.curriculum,
      ageLabel: g.ageLabel,
      audioSrc: `games/${id}.mp3`,
      ...styles[i % styles.length],
      pairs: g.pairs,
    };
  }),
  ...ACTION_RAW.map((g, i): ArenaGame => {
    const id = `ag-${String(i + 81).padStart(3, '0')}`;
    const styles = [
      { accentBg: 'bg-[#FEF1E4]', accentText: 'text-[#B25E21]', swatchHex: '#F4A261' },
      { accentBg: 'bg-[#E6F4F1]', accentText: 'text-[#1E756B]', swatchHex: '#2A9D8F' },
      { accentBg: 'bg-[#FCF5DE]', accentText: 'text-[#7F6111]', swatchHex: '#D4A024' },
      { accentBg: 'bg-[#FDECE6]', accentText: 'text-[#A84932]', swatchHex: '#D96B52' },
    ];
    return {
      id,
      title: g.title,
      subtitle: g.subtitle,
      category: 'action',
      curriculum: g.curriculum,
      ageLabel: g.ageLabel,
      audioSrc: `games/${id}.mp3`,
      ...styles[i % styles.length],
      realWorldTip: g.tip,
      steps: g.steps.map((st, si) => ({
        ...st,
        audioSrc: `games/${id}-s${si + 1}.mp3`,
      })),
    };
  }),
];
