import { ANIMAL_PHONICS_ITEMS } from './phonicsAnimals';
import { WORD_PHONICS_ITEMS } from './phonicsWords';

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'star';

export interface ColorOption {
  id: string;
  labelId: string;
  labelEn: string;
  hex: string;
  borderHex: string;
  audioSrc: string;
}

export interface ShapeOption {
  id: ShapeKind;
  labelId: string;
  labelEn: string;
  audioSrc: string;
}

export const MONTESSORI_COLORS: ColorOption[] = [
  { id: 'teal', labelId: 'Hijau Laut', labelEn: 'Teal', hex: '#2A9D8F', borderHex: '#1F7A6F', audioSrc: 'colors/teal.mp3' },
  { id: 'amber', labelId: 'Oranye Hangat', labelEn: 'Orange', hex: '#F4A261', borderHex: '#D58442', audioSrc: 'colors/amber.mp3' },
  { id: 'sun', labelId: 'Kuning Mentari', labelEn: 'Yellow', hex: '#E9C46A', borderHex: '#C9A246', audioSrc: 'colors/sun.mp3' },
  { id: 'coral', labelId: 'Merah Bata', labelEn: 'Coral', hex: '#D96B52', borderHex: '#B6513A', audioSrc: 'colors/coral.mp3' },
  { id: 'sky', labelId: 'Biru Langit', labelEn: 'Blue', hex: '#5E9AC2', borderHex: '#43799D', audioSrc: 'colors/sky.mp3' },
];

export const MONTESSORI_SHAPES: ShapeOption[] = [
  { id: 'circle', labelId: 'Lingkaran', labelEn: 'Circle', audioSrc: 'shapes/circle.mp3' },
  { id: 'square', labelId: 'Persegi', labelEn: 'Square', audioSrc: 'shapes/square.mp3' },
  { id: 'triangle', labelId: 'Segitiga', labelEn: 'Triangle', audioSrc: 'shapes/triangle.mp3' },
  { id: 'star', labelId: 'Bintang', labelEn: 'Star', audioSrc: 'shapes/star.mp3' },
];

export type SortingThemeId = 'habitat' | 'produce' | 'daynight' | 'transport';

export interface SortingItem {
  id: string;
  label: string;
  labelEn: string;
  group: 'A' | 'B';
  kind:
    | 'cat'
    | 'elephant'
    | 'rabbit'
    | 'chicken'
    | 'fish'
    | 'whale'
    | 'octopus'
    | 'crab'
    | 'apple'
    | 'banana'
    | 'orange'
    | 'grape'
    | 'carrot'
    | 'broccoli'
    | 'corn'
    | 'tomato'
    | 'sun'
    | 'moon'
    | 'cloud'
    | 'star'
    | 'car'
    | 'plane'
    | 'bike'
    | 'bird';
  color: string;
}

export interface SortingTheme {
  id: SortingThemeId;
  title: string;
  subtitle: string;
  groupA: { label: string; hint: string; bg: string; accent: string };
  groupB: { label: string; hint: string; bg: string; accent: string };
  items: SortingItem[];
}

export const SORTING_THEMES: SortingTheme[] = [
  {
    id: 'habitat',
    title: 'Hewan Darat vs Air',
    subtitle: 'Kelompokkan setiap hewan ke tempat tinggalnya',
    groupA: {
      label: 'Darat',
      hint: 'Hidup di tanah & rumput',
      bg: 'bg-[#FEF1E4]',
      accent: 'text-[#B25E21] border-[#F0CFAF]',
    },
    groupB: {
      label: 'Air',
      hint: 'Hidup di sungai & laut',
      bg: 'bg-[#E6F4F1]',
      accent: 'text-[#1E756B] border-[#BBDED6]',
    },
    items: [
      { id: 'h-cat', label: 'Kucing', labelEn: 'Cat', group: 'A', kind: 'cat', color: '#E08E52' },
      { id: 'h-fish', label: 'Ikan', labelEn: 'Fish', group: 'B', kind: 'fish', color: '#2A9D8F' },
      { id: 'h-ele', label: 'Gajah', labelEn: 'Elephant', group: 'A', kind: 'elephant', color: '#78909C' },
      { id: 'h-whale', label: 'Paus', labelEn: 'Whale', group: 'B', kind: 'whale', color: '#4B82A8' },
      { id: 'h-rab', label: 'Kelinci', labelEn: 'Rabbit', group: 'A', kind: 'rabbit', color: '#C8A589' },
      { id: 'h-oct', label: 'Gurita', labelEn: 'Octopus', group: 'B', kind: 'octopus', color: '#C96F82' },
      { id: 'h-chk', label: 'Ayam', labelEn: 'Chicken', group: 'A', kind: 'chicken', color: '#D9A74A' },
      { id: 'h-crb', label: 'Kepiting', labelEn: 'Crab', group: 'B', kind: 'crab', color: '#D96B52' },
    ],
  },
  {
    id: 'produce',
    title: 'Buah vs Sayur',
    subtitle: 'Masukkan ke keranjang buah segar atau sayur hijau',
    groupA: {
      label: 'Buah',
      hint: 'Manis & segar dimakan',
      bg: 'bg-[#FCF5DE]',
      accent: 'text-[#7F6111] border-[#ECDA9E]',
    },
    groupB: {
      label: 'Sayur',
      hint: 'Sehat untuk lauk & sup',
      bg: 'bg-[#E6F4F1]',
      accent: 'text-[#1E756B] border-[#BBDED6]',
    },
    items: [
      { id: 'p-app', label: 'Apel', labelEn: 'Apple', group: 'A', kind: 'apple', color: '#D95D4C' },
      { id: 'p-car', label: 'Wortel', labelEn: 'Carrot', group: 'B', kind: 'carrot', color: '#EB8C44' },
      { id: 'p-ban', label: 'Pisang', labelEn: 'Banana', group: 'A', kind: 'banana', color: '#E3B947' },
      { id: 'p-bro', label: 'Brokoli', labelEn: 'Broccoli', group: 'B', kind: 'broccoli', color: '#3E8F64' },
      { id: 'p-org', label: 'Jeruk', labelEn: 'Orange', group: 'A', kind: 'orange', color: '#F4A261' },
      { id: 'p-crn', label: 'Jagung', labelEn: 'Corn', group: 'B', kind: 'corn', color: '#D9A83B' },
      { id: 'p-grp', label: 'Anggur', labelEn: 'Grape', group: 'A', kind: 'grape', color: '#7D6A9E' },
      { id: 'p-tom', label: 'Tomat', labelEn: 'Tomato', group: 'B', kind: 'tomato', color: '#CF5647' },
    ],
  },
  {
    id: 'daynight',
    title: 'Siang vs Malam',
    subtitle: 'Mana yang muncul saat matahari bersinar atau waktu tidur?',
    groupA: {
      label: 'Siang',
      hint: 'Cerah & waktunya main',
      bg: 'bg-[#FCF5DE]',
      accent: 'text-[#7F6111] border-[#ECDA9E]',
    },
    groupB: {
      label: 'Malam',
      hint: 'Tenang & waktunya tidur',
      bg: 'bg-[#E6F4F1]',
      accent: 'text-[#264653] border-[#B6CFD2]',
    },
    items: [
      { id: 'd-sun', label: 'Matahari', labelEn: 'Sun', group: 'A', kind: 'sun', color: '#E09F2E' },
      { id: 'd-moon', label: 'Bulan', labelEn: 'Moon', group: 'B', kind: 'moon', color: '#4B82A8' },
      { id: 'd-cloud', label: 'Awan Cerah', labelEn: 'Cloud', group: 'A', kind: 'cloud', color: '#5E9AC2' },
      { id: 'd-star', label: 'Bintang', labelEn: 'Star', group: 'B', kind: 'star', color: '#D9A83B' },
      { id: 'd-bird', label: 'Burung Berkicau', labelEn: 'Morning Bird', group: 'A', kind: 'bird', color: '#2A9D8F' },
      { id: 'd-lamp', label: 'Bintang Tidur', labelEn: 'Sleep Star', group: 'B', kind: 'star', color: '#7D6A9E' },
    ],
  },
  {
    id: 'transport',
    title: 'Darat vs Udara',
    subtitle: 'Bedakan mana yang berjalan di jalan atau terbang di langit',
    groupA: {
      label: 'Di Jalan',
      hint: 'Punya roda di darat',
      bg: 'bg-[#FEF1E4]',
      accent: 'text-[#B25E21] border-[#F0CFAF]',
    },
    groupB: {
      label: 'Di Langit',
      hint: 'Bisa terbang tinggi',
      bg: 'bg-[#E6F4F1]',
      accent: 'text-[#1E756B] border-[#BBDED6]',
    },
    items: [
      { id: 't-car', label: 'Mobil', labelEn: 'Car', group: 'A', kind: 'car', color: '#D96B52' },
      { id: 't-plane', label: 'Pesawat', labelEn: 'Airplane', group: 'B', kind: 'plane', color: '#4B82A8' },
      { id: 't-bike', label: 'Sepeda', labelEn: 'Bicycle', group: 'A', kind: 'bike', color: '#2A9D8F' },
      { id: 't-bird', label: 'Burung', labelEn: 'Bird', group: 'B', kind: 'bird', color: '#D9A83B' },
      { id: 't-car2', label: 'Bus Kota', labelEn: 'City Bus', group: 'A', kind: 'car', color: '#F4A261' },
      { id: 't-cloud', label: 'Balon Awan', labelEn: 'Sky Balloon', group: 'B', kind: 'cloud', color: '#5E9AC2' },
    ],
  },
];

export type PhonicsCategoryId = 'letters' | 'numbers' | 'colors' | 'animals' | 'words';

export type ColorObjectKind =
  | 'apple'
  | 'orange'
  | 'sun'
  | 'leaf'
  | 'drop'
  | 'grapes'
  | 'flower'
  | 'cookie'
  | 'hat'
  | 'cloud'
  | 'pebble'
  | 'umbrella'
  | 'star'
  | 'pear';

export interface PhonicsCardItem {
  id: string;
  symbol: string;
  labelId: string;
  labelEn: string;
  speakId: string;
  speakEn: string;
  audioSrc: string;
  audioSrcEn?: string;
  hint: string;
  tint: string;
  count?: number;
  swatchHex?: string;
  objectKind?: ColorObjectKind;
  voiceStyle?: string;
}

export const PHONICS_CATEGORIES: Array<{
  id: PhonicsCategoryId;
  label: string;
  items: PhonicsCardItem[];
}> = [
  {
    id: 'letters',
    label: 'Huruf',
    items: [
      { id: 'l-a', symbol: 'A', labelId: 'Apel', labelEn: 'Apple', speakId: 'A! Apel merah manis.', speakEn: 'A! Apple.', audioSrc: 'letters/l-a-id.mp3', audioSrcEn: 'letters/l-a-en.mp3', hint: 'a', tint: 'bg-[#FDECE6]' },
      { id: 'l-b', symbol: 'B', labelId: 'Bola', labelEn: 'Ball', speakId: 'B! Bola bundar.', speakEn: 'B! Ball.', audioSrc: 'letters/l-b-id.mp3', audioSrcEn: 'letters/l-b-en.mp3', hint: 'be', tint: 'bg-[#E6F4F1]' },
      { id: 'l-c', symbol: 'C', labelId: 'Cangkir', labelEn: 'Cup', speakId: 'C! Cangkir hangat.', speakEn: 'C! Cup.', audioSrc: 'letters/l-c-id.mp3', audioSrcEn: 'letters/l-c-en.mp3', hint: 'ce', tint: 'bg-[#FCF5DE]' },
      { id: 'l-d', symbol: 'D', labelId: 'Daun', labelEn: 'Leaf', speakId: 'D! Daun hijau.', speakEn: 'D! Duck.', audioSrc: 'letters/l-d-id.mp3', audioSrcEn: 'letters/l-d-en.mp3', hint: 'de', tint: 'bg-[#E6F4F1]' },
      { id: 'l-e', symbol: 'E', labelId: 'Ember', labelEn: 'Bucket', speakId: 'E! Ember air.', speakEn: 'E! Elephant.', audioSrc: 'letters/l-e-id.mp3', audioSrcEn: 'letters/l-e-en.mp3', hint: 'e', tint: 'bg-[#FEF1E4]' },
      { id: 'l-f', symbol: 'F', labelId: 'Foto', labelEn: 'Photo', speakId: 'F! Foto ceria.', speakEn: 'F! Fish.', audioSrc: 'letters/l-f-id.mp3', audioSrcEn: 'letters/l-f-en.mp3', hint: 'ef', tint: 'bg-[#EBF4FA]' },
      { id: 'l-g', symbol: 'G', labelId: 'Gajah', labelEn: 'Elephant', speakId: 'G! Gajah besar.', speakEn: 'G! Giraffe.', audioSrc: 'letters/l-g-id.mp3', audioSrcEn: 'letters/l-g-en.mp3', hint: 'ge', tint: 'bg-[#E6F4F1]' },
      { id: 'l-h', symbol: 'H', labelId: 'Hujan', labelEn: 'Rain', speakId: 'H! Hujan rintik.', speakEn: 'H! Hat.', audioSrc: 'letters/l-h-id.mp3', audioSrcEn: 'letters/l-h-en.mp3', hint: 'ha', tint: 'bg-[#EBF4FA]' },
      { id: 'l-i', symbol: 'I', labelId: 'Ikan', labelEn: 'Fish', speakId: 'I! Ikan berenang.', speakEn: 'I! Ice cream.', audioSrc: 'letters/l-i-id.mp3', audioSrcEn: 'letters/l-i-en.mp3', hint: 'i', tint: 'bg-[#E6F4F1]' },
      { id: 'l-j', symbol: 'J', labelId: 'Jeruk', labelEn: 'Orange', speakId: 'J! Jeruk segar.', speakEn: 'J! Juice.', audioSrc: 'letters/l-j-id.mp3', audioSrcEn: 'letters/l-j-en.mp3', hint: 'je', tint: 'bg-[#FEF1E4]' },
      { id: 'l-k', symbol: 'K', labelId: 'Kucing', labelEn: 'Cat', speakId: 'K! Kucing lucu.', speakEn: 'K! Kite.', audioSrc: 'letters/l-k-id.mp3', audioSrcEn: 'letters/l-k-en.mp3', hint: 'ka', tint: 'bg-[#FCF5DE]' },
      { id: 'l-l', symbol: 'L', labelId: 'Lampu', labelEn: 'Lamp', speakId: 'L! Lampu terang.', speakEn: 'L! Lion.', audioSrc: 'letters/l-l-id.mp3', audioSrcEn: 'letters/l-l-en.mp3', hint: 'el', tint: 'bg-[#FCF5DE]' },
      { id: 'l-m', symbol: 'M', labelId: 'Mata', labelEn: 'Eyes', speakId: 'M! Mata berbinar.', speakEn: 'M! Moon.', audioSrc: 'letters/l-m-id.mp3', audioSrcEn: 'letters/l-m-en.mp3', hint: 'em', tint: 'bg-[#FEF1E4]' },
      { id: 'l-n', symbol: 'N', labelId: 'Nanas', labelEn: 'Pineapple', speakId: 'N! Nanas kuning.', speakEn: 'N! Nest.', audioSrc: 'letters/l-n-id.mp3', audioSrcEn: 'letters/l-n-en.mp3', hint: 'en', tint: 'bg-[#FCF5DE]' },
      { id: 'l-o', symbol: 'O', labelId: 'Ombak', labelEn: 'Wave', speakId: 'O! Ombak laut.', speakEn: 'O! Owl.', audioSrc: 'letters/l-o-id.mp3', audioSrcEn: 'letters/l-o-en.mp3', hint: 'o', tint: 'bg-[#EBF4FA]' },
      { id: 'l-p', symbol: 'P', labelId: 'Pohon', labelEn: 'Tree', speakId: 'P! Pohon rindang.', speakEn: 'P! Panda.', audioSrc: 'letters/l-p-id.mp3', audioSrcEn: 'letters/l-p-en.mp3', hint: 'pe', tint: 'bg-[#E6F4F1]' },
      { id: 'l-q', symbol: 'Q', labelId: 'Kuis / Quiz', labelEn: 'Queen', speakId: 'Q! Quiz seru bersama.', speakEn: 'Q! Queen.', audioSrc: 'letters/l-q-id.mp3', audioSrcEn: 'letters/l-q-en.mp3', hint: 'ki', tint: 'bg-[#F2EEF8]' },
      { id: 'l-r', symbol: 'R', labelId: 'Rumah', labelEn: 'House', speakId: 'R! Rumah nyaman.', speakEn: 'R! Rabbit.', audioSrc: 'letters/l-r-id.mp3', audioSrcEn: 'letters/l-r-en.mp3', hint: 'er', tint: 'bg-[#FEF1E4]' },
      { id: 'l-s', symbol: 'S', labelId: 'Susu', labelEn: 'Milk', speakId: 'S! Susu sehat.', speakEn: 'S! Sun.', audioSrc: 'letters/l-s-id.mp3', audioSrcEn: 'letters/l-s-en.mp3', hint: 'es', tint: 'bg-[#FCF5DE]' },
      { id: 'l-t', symbol: 'T', labelId: 'Topi', labelEn: 'Hat', speakId: 'T! Topi bundar.', speakEn: 'T! Tiger.', audioSrc: 'letters/l-t-id.mp3', audioSrcEn: 'letters/l-t-en.mp3', hint: 'te', tint: 'bg-[#FDECE6]' },
      { id: 'l-u', symbol: 'U', labelId: 'Ulat', labelEn: 'Caterpillar', speakId: 'U! Ulat hijau.', speakEn: 'U! Umbrella.', audioSrc: 'letters/l-u-id.mp3', audioSrcEn: 'letters/l-u-en.mp3', hint: 'u', tint: 'bg-[#E6F4F1]' },
      { id: 'l-v', symbol: 'V', labelId: 'Vas', labelEn: 'Vase', speakId: 'V! Vas bunga cantik.', speakEn: 'V! Violin.', audioSrc: 'letters/l-v-id.mp3', audioSrcEn: 'letters/l-v-en.mp3', hint: 've', tint: 'bg-[#F2EEF8]' },
      { id: 'l-w', symbol: 'W', labelId: 'Wortel', labelEn: 'Carrot', speakId: 'W! Wortel oranye.', speakEn: 'W! Water.', audioSrc: 'letters/l-w-id.mp3', audioSrcEn: 'letters/l-w-en.mp3', hint: 'we', tint: 'bg-[#FEF1E4]' },
      { id: 'l-x', symbol: 'X', labelId: 'Xilofon', labelEn: 'Xylophone', speakId: 'X! Xilofon merdu.', speakEn: 'X! Xylophone.', audioSrc: 'letters/l-x-id.mp3', audioSrcEn: 'letters/l-x-en.mp3', hint: 'eks', tint: 'bg-[#EBF4FA]' },
      { id: 'l-y', symbol: 'Y', labelId: 'Yoyo', labelEn: 'Yoyo', speakId: 'Y! Yoyo berputar.', speakEn: 'Y! Yoyo.', audioSrc: 'letters/l-y-id.mp3', audioSrcEn: 'letters/l-y-en.mp3', hint: 'ye', tint: 'bg-[#FCF5DE]' },
      { id: 'l-z', symbol: 'Z', labelId: 'Zebra', labelEn: 'Zebra', speakId: 'Z! Zebra belang.', speakEn: 'Z! Zebra.', audioSrc: 'letters/l-z-id.mp3', audioSrcEn: 'letters/l-z-en.mp3', hint: 'zet', tint: 'bg-[#F7F3EB]' },
    ],
  },
  {
    id: 'numbers',
    label: 'Angka',
    items: [
      { id: 'n-1', symbol: '1', count: 1, objectKind: 'apple', labelId: 'Satu', labelEn: 'One', speakId: 'Satu! Ada satu apel.', speakEn: 'One! One apple.', audioSrc: 'numbers/n-1-id.mp3', audioSrcEn: 'numbers/n-1-en.mp3', hint: '1 apel', tint: 'bg-[#FDECE6]' },
      { id: 'n-2', symbol: '2', count: 2, objectKind: 'star', labelId: 'Dua', labelEn: 'Two', speakId: 'Dua! Satu, dua bintang.', speakEn: 'Two! One, two stars.', audioSrc: 'numbers/n-2-id.mp3', audioSrcEn: 'numbers/n-2-en.mp3', hint: '2 bintang', tint: 'bg-[#FCF5DE]' },
      { id: 'n-3', symbol: '3', count: 3, objectKind: 'orange', labelId: 'Tiga', labelEn: 'Three', speakId: 'Tiga! Satu, dua, tiga jeruk.', speakEn: 'Three! Three oranges.', audioSrc: 'numbers/n-3-id.mp3', audioSrcEn: 'numbers/n-3-en.mp3', hint: '3 jeruk', tint: 'bg-[#FEF1E4]' },
      { id: 'n-4', symbol: '4', count: 4, objectKind: 'leaf', labelId: 'Empat', labelEn: 'Four', speakId: 'Empat! Ada empat daun hijau.', speakEn: 'Four! Four green leaves.', audioSrc: 'numbers/n-4-id.mp3', audioSrcEn: 'numbers/n-4-en.mp3', hint: '4 daun', tint: 'bg-[#E6F4F1]' },
      { id: 'n-5', symbol: '5', count: 5, objectKind: 'flower', labelId: 'Lima', labelEn: 'Five', speakId: 'Lima! Ada lima bunga cantik.', speakEn: 'Five! Five flowers.', audioSrc: 'numbers/n-5-id.mp3', audioSrcEn: 'numbers/n-5-en.mp3', hint: '5 bunga', tint: 'bg-[#F2EEF8]' },
      { id: 'n-6', symbol: '6', count: 6, objectKind: 'drop', labelId: 'Enam', labelEn: 'Six', speakId: 'Enam! Ada enam tetes air.', speakEn: 'Six! Six water drops.', audioSrc: 'numbers/n-6-id.mp3', audioSrcEn: 'numbers/n-6-en.mp3', hint: '6 tetes air', tint: 'bg-[#EBF4FA]' },
      { id: 'n-7', symbol: '7', count: 7, objectKind: 'pear', labelId: 'Tujuh', labelEn: 'Seven', speakId: 'Tujuh! Ada tujuh buah pir.', speakEn: 'Seven! Seven pears.', audioSrc: 'numbers/n-7-id.mp3', audioSrcEn: 'numbers/n-7-en.mp3', hint: '7 pir', tint: 'bg-[#E6F4F1]' },
      { id: 'n-8', symbol: '8', count: 8, objectKind: 'cookie', labelId: 'Delapan', labelEn: 'Eight', speakId: 'Delapan! Ada delapan biskuit.', speakEn: 'Eight! Eight cookies.', audioSrc: 'numbers/n-8-id.mp3', audioSrcEn: 'numbers/n-8-en.mp3', hint: '8 biskuit', tint: 'bg-[#FEF1E4]' },
      { id: 'n-9', symbol: '9', count: 9, objectKind: 'grapes', labelId: 'Sembilan', labelEn: 'Nine', speakId: 'Sembilan! Ada sembilan anggur.', speakEn: 'Nine! Nine grapes.', audioSrc: 'numbers/n-9-id.mp3', audioSrcEn: 'numbers/n-9-en.mp3', hint: '9 anggur', tint: 'bg-[#F2EEF8]' },
      { id: 'n-10', symbol: '10', count: 10, objectKind: 'sun', labelId: 'Sepuluh', labelEn: 'Ten', speakId: 'Sepuluh! Hebat, ada sepuluh matahari!', speakEn: 'Ten! Ten bright suns!', audioSrc: 'numbers/n-10-id.mp3', audioSrcEn: 'numbers/n-10-en.mp3', hint: '10 matahari', tint: 'bg-[#FCF5DE]' },
    ],
  },
  {
    id: 'colors',
    label: 'Warna',
    items: [
      { id: 'c-red', symbol: '●', swatchHex: '#D95D4C', objectKind: 'apple', labelId: 'Merah', labelEn: 'Red', speakId: 'Warna merah, seperti buah apel yang manis!', speakEn: 'Red, like a sweet red apple!', audioSrc: 'colors/c-red-id.mp3', audioSrcEn: 'colors/c-red-en.mp3', hint: 'Apel', tint: 'bg-[#FDECE6]' },
      { id: 'c-org', symbol: '●', swatchHex: '#F4A261', objectKind: 'orange', labelId: 'Oranye', labelEn: 'Orange', speakId: 'Warna oranye, seperti jeruk yang segar!', speakEn: 'Orange, like a juicy orange!', audioSrc: 'colors/c-org-id.mp3', audioSrcEn: 'colors/c-org-en.mp3', hint: 'Jeruk', tint: 'bg-[#FEF1E4]' },
      { id: 'c-yel', symbol: '●', swatchHex: '#E9C46A', objectKind: 'sun', labelId: 'Kuning', labelEn: 'Yellow', speakId: 'Warna kuning, seperti matahari pagi yang hangat!', speakEn: 'Yellow, like the warm morning sun!', audioSrc: 'colors/c-yel-id.mp3', audioSrcEn: 'colors/c-yel-en.mp3', hint: 'Matahari', tint: 'bg-[#FCF5DE]' },
      { id: 'c-lime', symbol: '●', swatchHex: '#84B84D', objectKind: 'pear', labelId: 'Hijau Muda', labelEn: 'Light Green', speakId: 'Warna hijau muda, seperti buah pir yang segar!', speakEn: 'Light green, like a fresh pear!', audioSrc: 'colors/c-lime-id.mp3', audioSrcEn: 'colors/c-lime-en.mp3', hint: 'Pir', tint: 'bg-[#EFF6E4]' },
      { id: 'c-grn', symbol: '●', swatchHex: '#2A9D8F', objectKind: 'leaf', labelId: 'Hijau', labelEn: 'Green', speakId: 'Warna hijau, seperti daun di pohon!', speakEn: 'Green, like a fresh leaf!', audioSrc: 'colors/c-grn-id.mp3', audioSrcEn: 'colors/c-grn-en.mp3', hint: 'Daun', tint: 'bg-[#E6F4F1]' },
      { id: 'c-sky', symbol: '●', swatchHex: '#7BC4E2', objectKind: 'umbrella', labelId: 'Biru Muda', labelEn: 'Light Blue', speakId: 'Warna biru muda, seperti payung cerah!', speakEn: 'Light blue, like a bright umbrella!', audioSrc: 'colors/c-sky-id.mp3', audioSrcEn: 'colors/c-sky-en.mp3', hint: 'Payung', tint: 'bg-[#E9F5FB]' },
      { id: 'c-blu', symbol: '●', swatchHex: '#4682B4', objectKind: 'drop', labelId: 'Biru', labelEn: 'Blue', speakId: 'Warna biru, seperti tetes air laut!', speakEn: 'Blue, like ocean water drops!', audioSrc: 'colors/c-blu-id.mp3', audioSrcEn: 'colors/c-blu-en.mp3', hint: 'Air', tint: 'bg-[#E6F0F8]' },
      { id: 'c-pur', symbol: '●', swatchHex: '#7D6A9E', objectKind: 'grapes', labelId: 'Ungu', labelEn: 'Purple', speakId: 'Warna ungu, seperti buah anggur manis!', speakEn: 'Purple, like sweet grapes!', audioSrc: 'colors/c-pur-id.mp3', audioSrcEn: 'colors/c-pur-en.mp3', hint: 'Anggur', tint: 'bg-[#F2EEF8]' },
      { id: 'c-pnk', symbol: '●', swatchHex: '#E07A9A', objectKind: 'flower', labelId: 'Merah Muda', labelEn: 'Pink', speakId: 'Warna merah muda, seperti bunga cantik di taman!', speakEn: 'Pink, like a pretty garden flower!', audioSrc: 'colors/c-pnk-id.mp3', audioSrcEn: 'colors/c-pnk-en.mp3', hint: 'Bunga', tint: 'bg-[#FBECEF]' },
      { id: 'c-brn', symbol: '●', swatchHex: '#9C6B43', objectKind: 'cookie', labelId: 'Cokelat', labelEn: 'Brown', speakId: 'Warna cokelat, seperti biskuit renyah!', speakEn: 'Brown, like a yummy cookie!', audioSrc: 'colors/c-brn-id.mp3', audioSrcEn: 'colors/c-brn-en.mp3', hint: 'Biskuit', tint: 'bg-[#F4ECE4]' },
      { id: 'c-blk', symbol: '●', swatchHex: '#2F3E46', objectKind: 'hat', labelId: 'Hitam', labelEn: 'Black', speakId: 'Warna hitam, seperti topi ajaib!', speakEn: 'Black, like a cute hat!', audioSrc: 'colors/c-blk-id.mp3', audioSrcEn: 'colors/c-blk-en.mp3', hint: 'Topi', tint: 'bg-[#ECEDED]' },
      { id: 'c-wht', symbol: '●', swatchHex: '#FFFFFF', objectKind: 'cloud', labelId: 'Putih', labelEn: 'White', speakId: 'Warna putih, seperti awan lembut di langit!', speakEn: 'White, like a fluffy white cloud!', audioSrc: 'colors/c-wht-id.mp3', audioSrcEn: 'colors/c-wht-en.mp3', hint: 'Awan', tint: 'bg-[#F7F9FA]' },
      { id: 'c-gry', symbol: '●', swatchHex: '#8C9AA1', objectKind: 'pebble', labelId: 'Abu-abu', labelEn: 'Gray', speakId: 'Warna abu-abu, seperti batu sungai yang halus!', speakEn: 'Gray, like a smooth river stone!', audioSrc: 'colors/c-gry-id.mp3', audioSrcEn: 'colors/c-gry-en.mp3', hint: 'Batu', tint: 'bg-[#F0F2F3]' },
      { id: 'c-gld', symbol: '●', swatchHex: '#D4A024', objectKind: 'star', labelId: 'Emas', labelEn: 'Gold', speakId: 'Warna emas, seperti bintang berkilau!', speakEn: 'Gold, like a shiny star!', audioSrc: 'colors/c-gld-id.mp3', audioSrcEn: 'colors/c-gld-en.mp3', hint: 'Bintang', tint: 'bg-[#FCF6E3]' },
    ],
  },
  {
    id: 'animals',
    label: 'Hewan',
    items: ANIMAL_PHONICS_ITEMS,
  },
  {
    id: 'words',
    label: 'Kata ID/EN',
    items: WORD_PHONICS_ITEMS,
  },
];

export interface StoryPrompt {
  id: string;
  title: string;
  theme: string;
  props: string[];
  narration: string;
  expressiveNarration: string;
  audioSrc: string;
  voiceStyle: string;
  physicalMission: string;
}

const STORY_STYLE_WARM =
  'Warm, affectionate, highly expressive Indonesian mother reading a playful pretend-play story directly to her toddler. Smiling voice, natural breathing, lively pitch changes on exclamations, gentle cozy pacing, never flat or robotic';
const STORY_STYLE_ADVENTURE =
  'Lively, joyful, playful Indonesian storyteller inviting a young child into an exciting living-room adventure. Warm wonder, expressive pauses, cheerful rises in pitch, natural human warmth, never robotic';

export const STORY_PROMPTS: StoryPrompt[] = [
  {
    id: 'st-01',
    title: 'Koki Warung Sarapan',
    theme: 'Peran Sehari-hari',
    props: ['Sendok sayur', 'Mangkuk plastik', 'Beras/kacang atau potongan kertas'],
    narration:
      'Halo Koki Kecil! Hari ini Ayah dan Bunda mampir ke warungmu karena lapar sekali. Yuk siapkan semangkuk sup hangat memakai sendok sayur dan sajikan dengan senyum paling ramah!',
    expressiveNarration:
      'Halooo, Koki Kecil! <laugh> Wah, hari ini Ayah dan Bunda mampir ke warungmu nih, karena perutnya keroncongan... lapar sekali! <breath> Yuk, siapkan semangkuk sup hangat pakai sendok sayur, aduk pelan-pelan... sreeek, sreeek! Lalu sajikan dengan senyum paling ramah, ya!',
    audioSrc: 'stories/st-01.mp3',
    voiceStyle: STORY_STYLE_WARM,
    physicalMission: 'Ubah sudut meja jadi warung kecil. Minta anak memesan, memasak, dan menyajikan makanan pura-pura.',
  },
  {
    id: 'st-02',
    title: 'Dokter Hewan di Ruang Tamu',
    theme: 'Empati & Peduli',
    props: ['Boneka hewan', 'Tisu atau kain kecil', 'Botol plastik kosong'],
    narration:
      'Wah, boneka kesayangan sedang bersin-bersin! Tolong periksa detak jantungnya dengan lembut, selimuti memakai kain hangat, lalu beri minum air pura-pura sampai ia ceria lagi.',
    expressiveNarration:
      'Hatsyiii! <gasp> Wah, dengar nggak? Boneka kesayangan sedang bersin-bersin! <breath> Dokter kecil, tolong periksa detak jantungnya pelan-pelan, ya... dug-dug, dug-dug. Selimuti pakai kain hangat, lalu beri minum air pura-pura sampai ia kembali ceria!',
    audioSrc: 'stories/st-02.mp3',
    voiceStyle: STORY_STYLE_WARM,
    physicalMission: 'Bergantian jadi dokter dan pemilik hewan. Ajak anak bertanya, "Apa yang dirasakan?"',
  },
  {
    id: 'st-03',
    title: 'Stasiun Kereta Kardus',
    theme: 'Imajinasi Ruang',
    props: ['Kardus bekas atau kursi berjajar', 'Potongan kertas tiket'],
    narration:
      'Tuut tuut! Kereta ekspres akan segera berangkat ke Kota Pelangi! Siapkan tiket kertas untuk setiap penumpang, periksa karcisnya, dan panggil semua naik sebelum pintu ditutup.',
    expressiveNarration:
      'Tuut... tuuut! <gasp> Perhatian semua penumpang! Kereta ekspres akan segera berangkat menuju Kota Pelangi! <breath> Pak Kondektur, yuk siapkan tiket kertasnya, cek satu per satu... klik! Lalu panggil semua naik sebelum pintunya ditutup. Berangkaaat!',
    audioSrc: 'stories/st-03.mp3',
    voiceStyle: STORY_STYLE_ADVENTURE,
    physicalMission: 'Susun 3 kursi sejajar. Anak menjadi masinis atau kondektur sambil bernyanyi Naik Kereta Api.',
  },
  {
    id: 'st-04',
    title: 'Ekspedisi Pemburu Warna',
    theme: 'Gerak & Observasi',
    props: ['Keranjang baju atau baskom kecil'],
    narration:
      'Kapten Penjelajah, kita punya misi rahasia! Dalam dua menit, kumpulkan tiga benda lembut berwarna hijau atau kuning dari sekeliling rumah dan bawa kembali ke markas karpet.',
    expressiveNarration:
      'Ssst... Kapten Penjelajah! <gasp> Kita punya misi rahasia nih! Siap? <breath> Dalam hitungan dua menit, ayo kumpulkan tiga benda lembut berwarna hijau atau kuning dari sekeliling rumah, lalu bawa cepat-cepat kembali ke markas karpet! Semangat, Kapten!',
    audioSrc: 'stories/st-04.mp3',
    voiceStyle: STORY_STYLE_ADVENTURE,
    physicalMission: 'Ajak anak berlari kecil mencari benda warna tertentu lalu hitung bersama hasilnya.',
  },
  {
    id: 'st-05',
    title: 'Toko Roti Bantal Empuk',
    theme: 'Berhitung & Kreativitas',
    props: ['Bantal sofa', 'Serbet atau selendang', 'Koin tutup botol'],
    narration:
      'Selamat pagi! Toko roti baru saja buka dengan roti bantal hangat. Berapa harga satu roti spesial hari ini? Yuk hitung bersama tutup botolnya sebagai uang belanja.',
    expressiveNarration:
      'Ting-ting! Selamat pagiii! <laugh> Toko roti paling wangi baru saja buka dengan roti bantal yang empuk dan hangat! <breath> Permisi, berapa ya harga satu roti spesial hari ini? Yuk hitung bersama koin tutup botolnya... satu, dua, tiga! Terima kasih!',
    audioSrc: 'stories/st-05.mp3',
    voiceStyle: STORY_STYLE_WARM,
    physicalMission: 'Gunakan bantal sofa sebagai roti besar dan tutup botol sebagai uang mainan.',
  },
  {
    id: 'st-06',
    title: 'Kapal Laut Menembus Hujan',
    theme: 'Suara & Gerak',
    props: ['Selimut besar', 'Guling sebagai dayung'],
    narration:
      'Ombak kecil mulai bergoyang! Naik ke atas kapal selimut, pegang guling sebagai dayung, lalu dayung pelan-pelan sampai kita melihat pulau bantal di ujung ruangan.',
    expressiveNarration:
      'Wuuuush... dengar suara ombaknya! <gasp> Ombak kecil mulai bergoyang kiri dan kanan! <breath> Ayo naik ke atas kapal selimut, pegang erat guling sebagai dayung... dayung pelan, satu, dua, satu, dua! Lihat di depan, ada Pulau Bantal!',
    audioSrc: 'stories/st-06.mp3',
    voiceStyle: STORY_STYLE_ADVENTURE,
    physicalMission: 'Bentangkan selimut di lantai. Miringkan badan ke kiri dan kanan saat ombak datang.',
  },
  {
    id: 'st-07',
    title: 'Penjaga Toko Buah Pagi',
    theme: 'Matematika Konkret',
    props: ['Buah asli di rumah atau bola kain', 'Kantong belanja kecil'],
    narration:
      'Pagi ini ada pembeli yang ingin membeli dua apel dan satu pisang segar. Yuk bantu hitung dengan jari, masukkan ke tas kain, lalu ucapkan terima kasih dengan ramah!',
    expressiveNarration:
      'Selamat pagi, Penjaga Toko! <laugh> Wah, buah-buahnya segar sekali ya hari ini! <breath> Aku mau beli dua apel merah dan satu pisang manis. Yuk bantu hitung pakai jari... satu, dua, tiga! Masukkan ke tas kain, lalu ucapkan terima kasih dengan senyum manis!',
    audioSrc: 'stories/st-07.mp3',
    voiceStyle: STORY_STYLE_WARM,
    physicalMission: 'Susun buah atau mainan sebagai dagangan pasar mini dan lakukan jual beli seru.',
  },
  {
    id: 'st-08',
    title: 'Kantor Pos Rumah Mini',
    theme: 'Bahasa & Sosial',
    props: ['Amplop bekas atau kertas lipat', 'Stiker kecil', 'Tas selempang'],
    narration:
      'Ting-tong! Ada surat penuh pelukan untuk Ibu dan Ayah! Tempelkan stiker sebagai perangko, masukkan ke tas posmu, lalu antarkan keliling ruangan dengan semangat.',
    expressiveNarration:
      'Ting-tong! Paket cinta sudah datang! <gasp> Ada surat istimewa penuh pelukan untuk Ibu dan Ayah! <breath> Ayo tempelkan stiker lucu sebagai perangko, masukkan ke tas posmu, lalu antarkan keliling ruangan... ketuk pintu dulu ya, tok tok tok!',
    audioSrc: 'stories/st-08.mp3',
    voiceStyle: STORY_STYLE_WARM,
    physicalMission: 'Buat gambar hati di kertas lalu kirimkan langsung kepada anggota keluarga di rumah.',
  },
  {
    id: 'st-09',
    title: 'Petualangan Astronot Selimut',
    theme: 'Imajinasi Sains',
    props: ['Kardus atau bantal bundar', 'Senter kecil'],
    narration:
      'Tiga, dua, satu... meluncur ke bulan! Berjalanlah pelan-pelan seolah tidak ada gravitasi, lalu sorotkan senter untuk melihat apakah ada kelinci putih di balik bintang.',
    expressiveNarration:
      'Semua astronot, bersiap ya! Kita hitung mundur... tiga... dua... satu... <gasp> meluncur ke bulan! Wuuuush! <breath> Wah, di sini ringan sekali! Melangkah pelan-pelan melayang... lalu sorotkan sentermu. Siapa tahu ada kelinci putih di balik bintang!',
    audioSrc: 'stories/st-09.mp3',
    voiceStyle: STORY_STYLE_ADVENTURE,
    physicalMission: 'Lompat ringan dan melangkah lambat seperti astronot di permukaan bulan.',
  },
  {
    id: 'st-10',
    title: 'Konser Dapur Ceria',
    theme: 'Musik & Ritme',
    props: ['Botol beras', 'Sendok kayu', 'Mangkuk plastik dibalik'],
    narration:
      'Selamat datang di Konser Ruang Tamu! Saat Bunda tepuk satu kali, kita ketuk pelan. Saat tepuk dua kali, goyangkan botol beras dengan gembira. Ayo mulai musiknya!',
    expressiveNarration:
      'Horee! Selamat datang di Konser Ruang Tamu! <laugh> Pemusik cilik sudah siap? <breath> Kalau Bunda tepuk satu kali, kita ketuk pelan... tuk, tuk. Kalau tepuk dua kali, goyangkan botol beras dengan gembira... syik, syik, syik! Ayo mulai musiknya!',
    audioSrc: 'stories/st-10.mp3',
    voiceStyle: STORY_STYLE_ADVENTURE,
    physicalMission: 'Ganti-ganti tempo cepat dan lambat untuk melatih pendengaran aktif anak.',
  },
  {
    id: 'st-11',
    title: 'Kebun Binatang Bantal',
    theme: 'Gerak & Suara',
    props: ['Boneka atau bantal sofa'],
    narration:
      'Kita sedang berjalan di kebun binatang! Lihat, di depan ada gajah besar melangkah berat, lalu ada kelinci kecil melompat ringan. Yuk tirukan gerakannya bersama!',
    expressiveNarration:
      'Wah, kita sedang jalan-jalan di Kebun Binatang Bantal! <gasp> Lihat di sebelah sana... ada gajah besar melangkah berat... duum, duum, preeeet! <laugh> Nah, kalau yang di sini, kelinci kecil melompat ringan... boing, boing! Yuk tirukan bareng-bareng!',
    audioSrc: 'stories/st-11.mp3',
    voiceStyle: STORY_STYLE_ADVENTURE,
    physicalMission: 'Ajak anak bergerak seperti 4 hewan berbeda sambil menyebutkan ciri khasnya.',
  },
  {
    id: 'st-12',
    title: 'Piknik Teduh di Karpet',
    theme: 'Kemandirian & Ikatan',
    props: ['Taplak atau kain lebar', 'Gelas plastik', 'Camilan kecil'],
    narration:
      'Cuaca di luar sedang nyaman. Yuk bentangkan tikar piknik di ruang tamu, susun gelasnya sendiri, lalu cerita satu hal paling menyenangkan yang terjadi hari ini.',
    expressiveNarration:
      'Mmm... cuaca hari ini terasa hangat dan nyaman sekali, ya. <breath> Yuk kita bentangkan tikar piknik di ruang tamu! Kamu bantu susun gelasnya pelan-pelan... rapi sekali! <laugh> Sambil menikmati camilan, cerita yuk, hal apa yang paling bikin kamu senang hari ini?',
    audioSrc: 'stories/st-12.mp3',
    voiceStyle: STORY_STYLE_WARM,
    physicalMission: 'Ajak anak ikut membentangkan kain dan membereskan gelas seusai piknik.',
  },
];
