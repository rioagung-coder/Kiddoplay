import { Activity, ActivityThumbnailKey, AgeGroup, CurriculumType } from '../types';
import { EXTRA_ACTIVITIES } from './extraActivities';

export const APP_IMAGES = {
  onboardingHero: '/src/assets/images/onboarding_hero_1797944899677.jpg',
  sensoryThumb: '/src/assets/images/sensory_play_thumb_1797944899988.jpg',
  motorThumb: '/src/assets/images/motor_play_thumb_1797944899733.jpg',
  premiumBanner: '/src/assets/images/premium_bundle_banner_1797944900841.jpg',
  grossMotor: '/src/assets/images/act_gross_motor_1797950504028.jpg',
  languageStory: '/src/assets/images/act_language_story_1797950502103.jpg',
  practicalLife: '/src/assets/images/act_practical_life_1797950502128.jpg',
  carTravel: '/src/assets/images/act_car_travel_1797950503364.jpg',
  rainyWater: '/src/assets/images/act_rainy_water_1797950503807.jpg',
  creativeCraft: '/src/assets/images/act_creative_craft_1797950505330.jpg',
} as const;

export function getActivityImageSrc(activity: Activity): string {
  const key: ActivityThumbnailKey | undefined = activity.thumbnail;
  if (key === 'sensory') return APP_IMAGES.sensoryThumb;
  if (key === 'motor') return APP_IMAGES.motorThumb;
  if (key === 'banner') return APP_IMAGES.premiumBanner;
  if (key === 'grossMotor') return APP_IMAGES.grossMotor;
  if (key === 'languageStory') return APP_IMAGES.languageStory;
  if (key === 'practicalLife') return APP_IMAGES.practicalLife;
  if (key === 'carTravel') return APP_IMAGES.carTravel;
  if (key === 'rainyWater') return APP_IMAGES.rainyWater;
  if (key === 'creativeCraft') return APP_IMAGES.creativeCraft;
  if (key === 'onboarding') return APP_IMAGES.onboardingHero;

  // Smart fallback by situation or category so every card always has an engaging illustration
  if (activity.situation === 'Di Dalam Mobil') return APP_IMAGES.carTravel;
  if (activity.situation === 'Saat Hujan') return APP_IMAGES.rainyWater;
  if (activity.category === 'Motorik Kasar') return APP_IMAGES.grossMotor;
  if (activity.category === 'Bahasa') return APP_IMAGES.languageStory;
  if (activity.category === 'Kemandirian') return APP_IMAGES.practicalLife;
  if (activity.category === 'Motorik Halus') return APP_IMAGES.creativeCraft;
  return APP_IMAGES.sensoryThumb;
}

const BASE_ACTIVITIES: Activity[] = [
  // ===================== BATITA (1–3 TAHUN) — 12 AKTIVITAS =====================
  {
    id: 'bat-01',
    title: 'Menyendok Kacang Hijau',
    ageGroup: 'batita',
    curriculum: 'Montessori',
    curriculumFocus: 'Practical Life',
    category: 'Sensorik',
    situation: 'Rumahan',
    duration: 15,
    daySlot: 1,
    materials: ['Baskom kecil', 'Kacang hijau atau beras segenggam', 'Sendok sayur kecil', '2 gelas plastik'],
    steps: [
      'Tuang kacang hijau ke dalam baskom di atas alas koran atau handuk.',
      'Ajak anak menyendok kacang hijau dari baskom ke dalam gelas plastik.',
      'Ganti irama main: hitung bareng setiap kali satu sendok penuh berhasil dituang.',
    ],
    benefit: 'Melatih koordinasi mata-tangan, otot pergelangan tangan, dan stimulasi tekstur alami.',
    thumbnail: 'sensory',
  },
  {
    id: 'bat-02',
    title: 'Klasifikasi Penjepit Jemuran',
    ageGroup: 'batita',
    curriculum: 'Montessori',
    curriculumFocus: 'Fine Motor',
    category: 'Motorik Halus',
    situation: 'Rumahan',
    duration: 15,
    daySlot: 1,
    materials: ['Kardus bekas berbentuk persegi/lingkaran', '6–8 penjepit jemuran plastik atau kayu'],
    steps: [
      'Berikan contoh cara menekan penjepit jemuran hingga terbuka lalu menjepitkannya di tepi kardus.',
      'Biarkan anak mencoba sendiri sambil menyemangati setiap jepitan yang menempel.',
      'Setelah penuh, ajak anak mencabut kembali penjepit satu per satu.',
    ],
    benefit: 'Menguatkan jari telunjuk dan ibu jari (pincer grasp) sebagai bekal memegang pensil kelak.',
    thumbnail: 'motor',
  },
  {
    id: 'bat-03',
    title: 'Rintangan Bantal Sofa',
    ageGroup: 'batita',
    curriculum: 'EYFS',
    curriculumFocus: 'Physical Development',
    category: 'Motorik Kasar',
    situation: 'Tanpa Persiapan',
    duration: 30,
    daySlot: 1,
    materials: ['3–4 bantal sofa', 'Guling', 'Karpet ruang tamu'],
    steps: [
      'Susun bantal sofa berjajar memanjang di lantai sebagai "bukit lembut".',
      'Letakkan guling di ujung sebagai jembatan yang harus dilangkahi.',
      'Ajak anak merangkak, memanjat, dan melangkahi rintangan sambil bertepuk tangan di garis akhir.',
    ],
    benefit: 'Mengembangkan keseimbangan tubuh, kekuatan kaki, dan keberanian bereksplorasi.',
    thumbnail: 'grossMotor',
  },
  {
    id: 'bat-04',
    title: 'Botol Musik Beras & Lonceng',
    ageGroup: 'batita',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Expressive Arts',
    category: 'Sensorik',
    situation: 'Rumahan',
    duration: 15,
    daySlot: 2,
    materials: ['2 botol plastik bening kering', 'Beras secukupnya', 'Kacang merah atau kerikil besar', 'Selotip untuk segel tutup'],
    steps: [
      'Isi satu botol dengan beras dan satu botol lagi dengan kacang merah (sepertiga bagian saja).',
      'Tutup rapat dan rekatkan tutup botol dengan selotip agar benar-benar aman.',
      'Goyangkan sambil bernyanyi lagu favorit, bandingkan suara lembut dan suara nyaringnya.',
    ],
    benefit: 'Mengasah pendengaran, kepekaan ritme, dan pemahaman sebab-akibat sederhana.',
    thumbnail: 'motor',
  },
  {
    id: 'bat-05',
    title: 'Tebak Benda dalam Kardus',
    ageGroup: 'batita',
    curriculum: 'EYFS',
    curriculumFocus: 'Communication',
    category: 'Bahasa',
    situation: 'Tanpa Persiapan',
    duration: 15,
    daySlot: 2,
    materials: ['Kardus bekas sepatu', 'Sendok kayu', 'Bola kain atau kaus kaki gulung', 'Sikat gigi baru'],
    steps: [
      'Masukkan 3 benda rumah tangga yang familiar ke dalam kardus tertutup.',
      'Minta anak merogoh satu benda tanpa mengintip lalu sebutkan namanya bersama-sama.',
      'Tambahkan kosakata sederhana seperti "keras", "lembut", "panjang", atau "halus".',
    ],
    benefit: 'Memperkaya kosakata aktif dan menajamkan kepekaan peraba anak.',
    thumbnail: 'onboarding',
  },
  {
    id: 'bat-06',
    title: 'Berbagi Air dengan Spons',
    ageGroup: 'batita',
    curriculum: 'Montessori',
    curriculumFocus: 'Practical Life',
    category: 'Kemandirian',
    situation: 'Saat Hujan',
    duration: 30,
    daySlot: 2,
    materials: ['2 baskom plastik', 'Air hangat kuku secukupnya', '1 spons cuci piring bersih', 'Handuk kecil'],
    steps: [
      'Isi satu baskom dengan air sedikit, biarkan baskom satunya kosong.',
      'Tunjukkan cara mencelupkan spons ke air lalu memerasnya ke baskom kosong.',
      'Sediakan handuk kecil agar anak ikut mengelap cipratan air sendiri di akhir permainan.',
    ],
    benefit: 'Melatih kekuatan telapak tangan, fokus, dan kebiasaan merapikan setelah bermain.',
    thumbnail: 'rainyWater',
  },
  {
    id: 'bat-07',
    title: 'Cerita Bayangan Senter',
    ageGroup: 'batita',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Light & Shadow',
    category: 'Bahasa',
    situation: 'Saat Hujan',
    duration: 15,
    daySlot: 3,
    materials: ['Dinding kosong', 'Senter kecil (atau lampu tidur)', 'Tangan orang tua & boneka kecil'],
    steps: [
      'Redupkan lampu kamar agar suasana terasa nyaman dan tidak terlalu gelap.',
      'Sorotkan senter ke dinding dan bentuk bayangan kelinci, burung, atau lambaian tangan.',
      'Ajak anak meniru suara hewan dan menyentuh bayangan di dinding.',
    ],
    benefit: 'Merangsang imajinasi, kemampuan menyimak cerita, dan ikatan emosional hangat.',
    thumbnail: 'languageStory',
    isPremiumLocked: true,
  },
  {
    id: 'bat-08',
    title: 'Kupas & Sobek Kertas Koran',
    ageGroup: 'batita',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Loose Parts',
    category: 'Motorik Halus',
    situation: 'Tanpa Persiapan',
    duration: 15,
    daySlot: 3,
    materials: ['Kertas koran atau majalah bekas', 'Keranjang baju kosong'],
    steps: [
      'Berikan selembar kertas bekas dan contohkan bunyi "kress" saat merobeknya perlahan.',
      'Remas potongan kertas menjadi bola-bola kecil bersama anak.',
      'Ajak anak melempar bola kertas itu masuk ke keranjang baju dari jarak dekat.',
    ],
    benefit: 'Melatih kekuatan kedua tangan secara bersamaan sekaligus melepaskan energi berlebih.',
    thumbnail: 'creativeCraft',
  },
  {
    id: 'bat-09',
    title: 'Pasang Kaus Kaki Kembar',
    ageGroup: 'batita',
    curriculum: 'Montessori',
    curriculumFocus: 'Order & Sorting',
    category: 'Kemandirian',
    situation: 'Tanpa Persiapan',
    duration: 15,
    daySlot: 3,
    materials: ['3–4 pasang kaus kaki bersih beda warna', 'Baskom lipat cucian'],
    steps: [
      'Acak semua kaus kaki bersih di depan anak di atas karpet.',
      'Pegang satu kaus kaki lalu tanya, "Mana ya kembarannya?"',
      'Puji anak saat menemukan warna yang sama dan ajak menggulungnya jadi bola lucu.',
    ],
    benefit: 'Mengenalkan konsep pasangan, warna, dan menumbuhkan rasa bangga bisa membantu orang tua.',
    thumbnail: 'practicalLife',
  },
  {
    id: 'bat-10',
    title: 'Tebak Warna Kendaraan',
    ageGroup: 'batita',
    curriculum: 'EYFS',
    curriculumFocus: 'Understanding the World',
    category: 'Bahasa',
    situation: 'Di Dalam Mobil',
    duration: 15,
    daySlot: 4,
    materials: ['Tidak perlu alat — cukup jendela mobil dan suara ceria'],
    steps: [
      'Saat mobil melaju, tunjuk kendaraan yang lewat dengan warna mencolok.',
      'Sebutkan: "Lihat, ada mobil merah besar! Bunyinya tin-tin!"',
      'Ajak anak menunjuk motor, bus, atau pohon yang mereka lihat sepanjang perjalanan.',
    ],
    benefit: 'Mengalihkan kebosanan di jalan secara alami sambil memperkaya kosakata visual.',
    thumbnail: 'carTravel',
    isPremiumLocked: true,
  },
  {
    id: 'bat-11',
    title: 'Drumer Panci & Sendok Sayur',
    ageGroup: 'batita',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Sound Exploration',
    category: 'Motorik Kasar',
    situation: 'Saat Hujan',
    duration: 30,
    daySlot: 4,
    materials: ['2 panci atau wajan kecil dibalik', 'Sendok sayur kayu', 'Bantal sebagai peredam suara jika perlu'],
    steps: [
      'Susun panci terbalik seperti panggung drum mini di atas karpet.',
      'Ketuk pelan-pelan lalu cepat sambil menyanyikan lagu "Balonku" atau "Naik Kereta Api".',
      'Ajak anak berhenti diam saat Anda bilang "Stop!" untuk melatih kontrol diri.',
    ],
    benefit: 'Melatih ritme tubuh, koordinasi lengan, dan kemampuan mendengarkan instruksi.',
    thumbnail: 'banner',
    isPremiumLocked: true,
  },
  {
    id: 'bat-12',
    title: 'Tempel Stiker di Garis Selotip',
    ageGroup: 'batita',
    curriculum: 'EYFS',
    curriculumFocus: 'Fine Motor',
    category: 'Motorik Halus',
    situation: 'Di Dalam Mobil',
    duration: 15,
    daySlot: 5,
    materials: ['Buku catatan kecil atau kardus lipat', 'Selotip kertas warna', 'Stiker bulat sederhana'],
    steps: [
      'Tempelkan selotip kertas memanjang di permukaan kardus kecil sebagai lintasan.',
      'Minta anak melepas stiker dan menempelkannya tepat di atas selotip kertas.',
      'Ciptakan permainan tambahan: kupas kembali selotip kertas yang menempel di sandaran tangan.',
    ],
    benefit: 'Menjaga fokus tenang selama perjalanan jauh dan melatih kelenturan jari.',
    thumbnail: 'carTravel',
    isPremiumLocked: true,
  },

  // ===================== PRA-SEKOLAH (3–5 TAHUN) — 12 AKTIVITAS =====================
  {
    id: 'pra-01',
    title: 'Terowongan Kardus Mobil-Mobilan',
    ageGroup: 'prasekolah',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Constructive Play',
    category: 'Motorik Halus',
    situation: 'Rumahan',
    duration: 30,
    daySlot: 1,
    materials: ['Kardus bekas air mineral/sepatu', 'Gunting (oleh orang tua)', 'Spidol/krayon', 'Selotip kertas'],
    steps: [
      'Buat dua bukaan lengkung di sisi kardus sehingga membentuk terowongan jalan raya.',
      'Ajak anak menggambar zebra cross, rambu, dan jalanan memakai spidol atau selotip kertas.',
      'Dorong mobil mainan atau tutup botol melewati terowongan sambil bermain peran.',
    ],
    benefit: 'Memacu kreativitas membangun, pemecahan masalah ruang, dan imajinasi bermain peran.',
    thumbnail: 'creativeCraft',
  },
  {
    id: 'pra-02',
    title: 'Sortir Biji dengan Sendok Sayur',
    ageGroup: 'prasekolah',
    curriculum: 'Montessori',
    curriculumFocus: 'Sensorial',
    category: 'Sensorik',
    situation: 'Rumahan',
    duration: 15,
    daySlot: 1,
    materials: ['Campuran kacang hijau & beras dalam baskom', 'Saringan teh/dapur', '2 mangkuk plastik'],
    steps: [
      'Campurkan segenggam beras dan kacang hijau dalam satu baskom kering.',
      'Tantang anak memisahkan beras dan kacang hijau menggunakan saringan kecil dan sendok.',
      'Bandingkan jumlah kedua mangkuk menggunakan istilah "lebih banyak" dan "lebih sedikit".',
    ],
    benefit: 'Melatih konsentrasi panjang, konsep matematika awal, dan ketelitian tangan.',
    thumbnail: 'sensory',
  },
  {
    id: 'pra-03',
    title: 'Lantai Lahar dari Bantal Sofa',
    ageGroup: 'prasekolah',
    curriculum: 'EYFS',
    curriculumFocus: 'Physical Development',
    category: 'Motorik Kasar',
    situation: 'Tanpa Persiapan',
    duration: 30,
    daySlot: 1,
    materials: ['5–6 bantal sofa atau alas duduk', 'Timer jam sederhana (opsional)'],
    steps: [
      'Sebarkan bantal sofa di lantai dengan jarak selangkah kaki anak.',
      'Aturan main: lantai adalah "sungai lahar", anak harus menyeberang hanya dengan menginjak bantal.',
      'Tambahkan misi seru: bawa satu boneka kecil menuju "pulau aman" di sofa.',
    ],
    benefit: 'Mengasah kelincahan, keseimbangan dinamis, dan perencanaan gerak tubuh.',
    thumbnail: 'grossMotor',
  },
  {
    id: 'pra-04',
    title: 'Menyusun Cerita 3 Benda Rumah',
    ageGroup: 'prasekolah',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Storytelling',
    category: 'Bahasa',
    situation: 'Tanpa Persiapan',
    duration: 15,
    daySlot: 2,
    materials: ['Sendok sayur', 'Kaus kaki', 'Botol plastik kosong'],
    steps: [
      'Letakkan 3 benda acak dari rumah di hadapan anak.',
      'Mulai kalimat pertama: "Suatu pagi, Si Sendok Sayur bertemu Kaus Kaki Ajaib..."',
      'Minta anak melanjutkan cerita sesuai imajinasi liar mereka hingga tamat.',
    ],
    benefit: 'Melatih kemampuan merangkai kalimat runtut, imajinasi naratif, dan percaya diri berbicara.',
    thumbnail: 'languageStory',
  },
  {
    id: 'pra-05',
    title: 'Jepitan Berhitung & Warna',
    ageGroup: 'prasekolah',
    curriculum: 'Montessori',
    curriculumFocus: 'Early Maths',
    category: 'Motorik Halus',
    situation: 'Rumahan',
    duration: 15,
    daySlot: 2,
    materials: ['Potongan kardus bertuliskan angka 1–5', 'Penjepit jemuran warna-warni'],
    steps: [
      'Tulis angka 1 sampai 5 di atas potongan kardus kecil (bisa ditambah titik panduan).',
      'Minta anak menjepitkan jumlah penjepit jemuran sesuai angka yang tertera di kartu.',
      'Ajak anak mengecek kembali dengan menunjuk dan menghitung keras-keras.',
    ],
    benefit: 'Menggabungkan latihan otot jari dengan pengenalan angka dan berhitung konkret.',
    thumbnail: 'motor',
  },
  {
    id: 'pra-06',
    title: 'Asisten Lipat Lap & Saputangan',
    ageGroup: 'prasekolah',
    curriculum: 'Montessori',
    curriculumFocus: 'Practical Life',
    category: 'Kemandirian',
    situation: 'Tanpa Persiapan',
    duration: 15,
    daySlot: 2,
    materials: ['4–6 lap tangan/saputangan persegi', 'Keranjang kecil'],
    steps: [
      'Tunjukkan cara menyatukan ujung ke ujung kain hingga membentuk persegi panjang rapi.',
      'Ubah jadi tantangan seru: "Siapa bisa melipat dua kain paling rapi?"',
      'Minta anak menumpuk hasil lipatannya sendiri di laci atau keranjang.',
    ],
    benefit: 'Membangun kemandirian rumah tangga, koordinasi bilateral, dan rasa tanggung jawab.',
    thumbnail: 'practicalLife',
  },
  {
    id: 'pra-07',
    title: 'Tebak Huruf "Aku Melihat..."',
    ageGroup: 'prasekolah',
    curriculum: 'EYFS',
    curriculumFocus: 'Communication',
    category: 'Bahasa',
    situation: 'Di Dalam Mobil',
    duration: 15,
    daySlot: 3,
    materials: ['Tanpa alat — cukup suasana jalan atau dalam mobil'],
    steps: [
      'Pilih satu benda yang tampak dari jendela, misalnya pohon atau toko.',
      'Ucapkan petunjuk: "Aku melihat sesuatu yang warnanya hijau dan daunnya goyang!"',
      'Biarkan anak menebak lalu bergiliran menjadi pemberi petunjuk untuk orang tua.',
    ],
    benefit: 'Melatih logika deskriptif, kepekaan lingkungan, dan kesabaran menunggu giliran.',
    thumbnail: 'carTravel',
    isPremiumLocked: true,
  },
  {
    id: 'pra-08',
    title: 'Bowling Botol Plastik Bekas',
    ageGroup: 'prasekolah',
    curriculum: 'EYFS',
    curriculumFocus: 'Mathematics',
    category: 'Motorik Kasar',
    situation: 'Saat Hujan',
    duration: 30,
    daySlot: 3,
    materials: ['6 botol plastik kosong', 'Beras sedikit (opsional pemberat)', 'Bola kain/gulungan kaus kaki'],
    steps: [
      'Isi dasar botol dengan sedikit beras supaya berdiri stabil tapi tetap mudah jatuh.',
      'Susun membentuk segitiga di ujung lorong rumah.',
      'Ajak anak menggelindingkan gulungan kaus kaki dan hitung berapa botol yang berhasil roboh.',
    ],
    benefit: 'Melatih ketepatan bidikan, koordinasi lengan-mata, dan pengurangan angka sederhana.',
    thumbnail: 'grossMotor',
  },
  {
    id: 'pra-09',
    title: 'Eksperimen Tenggelam & Mengapung',
    ageGroup: 'prasekolah',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Inquiry & Science',
    category: 'Sensorik',
    situation: 'Saat Hujan',
    duration: 30,
    daySlot: 3,
    materials: ['Baskom besar berisi air', 'Sendok logam', 'Penjepit jemuran kayu', 'Tutup botol', 'Kertas dilipat'],
    steps: [
      'Tanyakan tebakan anak sebelum memasukkan benda: "Kira-kira sendok ini tenggelam atau mengapung?"',
      'Masukkan benda satu per satu ke baskom air dan amati hasilnya bersama.',
      'Kelompokkan benda menjadi dua barisan: tim mengapung dan tim tenggelam.',
    ],
    benefit: 'Menumbuhkan rasa ingin tahu sains dasar, prediksi, dan kemampuan observasi.',
    thumbnail: 'rainyWater',
    isPremiumLocked: true,
  },
  {
    id: 'pra-10',
    title: 'Lomba Tuang Air Tanpa Tumpah',
    ageGroup: 'prasekolah',
    curriculum: 'Montessori',
    curriculumFocus: 'Practical Life',
    category: 'Kemandirian',
    situation: 'Rumahan',
    duration: 15,
    daySlot: 4,
    materials: ['Teko kecil berisi air matang', '2–3 gelas plastik dengan garis batas selotip', 'Lap meja'],
    steps: [
      'Tempelkan selotip kertas di sepertiga tinggi gelas sebagai "garis tujuan".',
      'Ajarkan anak menuang air perlahan menggunakan kedua tangan sampai tepat di garis.',
      'Sediakan lap kecil agar anak merasa tenang dan percaya diri jika ada tetesan tumpah.',
    ],
    benefit: 'Membangun keterampilan melayani diri sendiri saat makan dan stabilitas pergelangan tangan.',
    thumbnail: 'practicalLife',
    isPremiumLocked: true,
  },
  {
    id: 'pra-11',
    title: 'Rantai Cerita Emoji & Suara',
    ageGroup: 'prasekolah',
    curriculum: 'EYFS',
    curriculumFocus: 'Personal & Social',
    category: 'Bahasa',
    situation: 'Di Dalam Mobil',
    duration: 15,
    daySlot: 4,
    materials: ['Tanpa alat — cukup ekspresi wajah dan suara orang tua'],
    steps: [
      'Sebutkan sebuah emosi seperti "senang banget", "kaget", atau "ngantuk".',
      'Ajak anak menirukan ekspresi dan menceritakan satu kejadian yang membuat mereka merasa begitu.',
      'Tutup dengan pelukan atau tos hangat sesampainya di tujuan.',
    ],
    benefit: 'Mengembangkan literasi emosi agar anak lebih mudah mengungkapkan perasaan tanpa tantrum.',
    thumbnail: 'carTravel',
    isPremiumLocked: true,
  },
  {
    id: 'pra-12',
    title: 'Menjahit Kartu Kardus Sederhana',
    ageGroup: 'prasekolah',
    curriculum: 'Reggio Emilia',
    curriculumFocus: 'Expressive Arts',
    category: 'Motorik Halus',
    situation: 'Saat Hujan',
    duration: 30,
    daySlot: 5,
    materials: ['Potongan kardus bentuk bintang/awan', 'Pembolong kertas atau tusuk pensil (oleh orang tua)', 'Tali sepatu bekas'],
    steps: [
      'Buat 6–8 lubang berjarak rapi di sekeliling tepi kardus.',
      'Ikat satu ujung tali sepatu agar tidak mudah lepas saat ditarik.',
      'Ajak anak memasukkan tali keluar-masuk lubang secara bergantian membentuk pola jahitan.',
    ],
    benefit: 'Melatih kesabaran, ketangkasan dua tangan, dan kesiapan menulis rapi.',
    thumbnail: 'creativeCraft',
    isPremiumLocked: true,
  },
];

export const ACTIVITIES: Activity[] = [...BASE_ACTIVITIES, ...EXTRA_ACTIVITIES];

export const CURRICULUM_LIST: CurriculumType[] = [
  'Montessori',
  'Reggio Emilia',
  'EYFS',
];

export function getActivitiesByAge(ageGroup: AgeGroup): Activity[] {
  return ACTIVITIES.filter((a) => a.ageGroup === ageGroup);
}

export const TOTAL_MISSION_DAYS = 30;
export const MAX_DAILY_MISSIONS = 10;

// Simple deterministic PRNG (Mulberry32) so each day's 10 missions are consistent yet varied
function seededRandom(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function getDailyMissions(
  ageGroup: AgeGroup,
  dayNumber: number,
  durationFilter: 'all' | 15 | 30
): Activity[] {
  const safeDay = Math.max(1, Math.min(TOTAL_MISSION_DAYS, Math.floor(dayNumber)));
  const pool = getActivitiesByAge(ageGroup);
  const filteredPool =
    durationFilter === 'all' ? pool : pool.filter((a) => a.duration === durationFilter);

  const source = filteredPool.length > 0 ? filteredPool : pool;
  const targetCount = Math.min(MAX_DAILY_MISSIONS, source.length);
  if (targetCount === 0) return [];

  // Group by category and shuffle each bucket deterministically for this day + ageGroup
  const seedBase =
    safeDay * 2654435761 + (ageGroup === 'batita' ? 1013 : 2029) + (durationFilter === 'all' ? 0 : durationFilter * 37);
  const rng = seededRandom(seedBase);

  const byCategory = new Map<string, Activity[]>();
  for (const act of source) {
    const list = byCategory.get(act.category) ?? [];
    list.push(act);
    byCategory.set(act.category, list);
  }

  // Deterministic shuffle of categories and activities inside each category
  const categories = Array.from(byCategory.keys()).sort((a, b) => a.localeCompare(b));
  for (let i = categories.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [categories[i], categories[j]] = [categories[j], categories[i]];
  }
  for (const cat of categories) {
    const items = byCategory.get(cat)!;
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
  }

  // Round-robin pick across categories so every day has maximum variety
  const picks: Activity[] = [];
  const usedIds = new Set<string>();
  let round = 0;
  while (picks.length < targetCount) {
    let addedInRound = false;
    for (const cat of categories) {
      if (picks.length >= targetCount) break;
      const items = byCategory.get(cat)!;
      if (round < items.length) {
        const candidate = items[round];
        if (!usedIds.has(candidate.id)) {
          picks.push(candidate);
          usedIds.add(candidate.id);
          addedInRound = true;
        }
      }
    }
    if (!addedInRound) break;
    round++;
  }

  return picks;
}
