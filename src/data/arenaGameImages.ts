import type { ArenaGame } from '../types/arenaGames';

import gameQuizCover from '../assets/images/game_quiz_cover_1797981570099.jpg';
import gameCountingCover from '../assets/images/game_counting_cover_1797981571462.jpg';
import gameSortingCover from '../assets/images/game_sorting_cover_1797981570725.jpg';
import gamePatternCover from '../assets/images/game_pattern_cover_1797981571697.jpg';
import gameMemoryCover from '../assets/images/game_memory_cover_1797981572905.jpg';

// 10 new theme-specific storybook covers
import gameFarmAnimals from '../assets/images/game_farm_animals_1797982646122.jpg';
import gameOceanLife from '../assets/images/game_ocean_life_1797982647058.jpg';
import gameSkyWeather from '../assets/images/game_sky_weather_1797982647585.jpg';
import gameFruitsVeggies from '../assets/images/game_fruits_veggies_1797982646557.jpg';
import gameVehicles from '../assets/images/game_vehicles_1797982648614.jpg';
import gameHomeRooms from '../assets/images/game_home_rooms_1797982663218.jpg';
import gameProfessionsManners from '../assets/images/game_professions_manners_1797982666554.jpg';
import gameNatureGarden from '../assets/images/game_nature_garden_1797982666456.jpg';
import gameSafariAnimals from '../assets/images/game_safari_animals_1797982666045.jpg';
import gameBodyRhythm from '../assets/images/game_body_rhythm_1797982667449.jpg';

// 9 dedicated bespoke covers matching exact game titles
import gamePoliteWords from '../assets/images/game_polite_words_1797989629113.jpg';
import gameFeelings from '../assets/images/game_feelings_1797989630197.jpg';
import gameOpposites from '../assets/images/game_opposites_1797989629999.jpg';
import gamePartyHats from '../assets/images/game_party_hats_1797989632000.jpg';
import gameFacialExpressions from '../assets/images/game_facial_expressions_1797989632871.jpg';
import gamePatternAabLime from '../assets/images/game_pattern_aab_lime.svg';
import gamePatternAabOrange from '../assets/images/game_pattern_aab_orange.svg';
import gamePatternAbbCheerful from '../assets/images/game_pattern_abb_cheerful.svg';
import gamePatternAbc3Colors from '../assets/images/game_pattern_abc_3colors.svg';

// 11 remaining exact pattern SVG covers
import gamePatternAbRainbow from '../assets/images/game_pattern_ab_rainbow.svg';
import gamePatternStarSquare from '../assets/images/game_pattern_star_square.svg';
import gamePatternSkyLeaf from '../assets/images/game_pattern_sky_leaf.svg';
import gamePatternGardenFlower from '../assets/images/game_pattern_garden_flower.svg';
import gamePatternStarTrain from '../assets/images/game_pattern_star_train.svg';
import gamePatternShapeTower from '../assets/images/game_pattern_shape_tower.svg';
import gamePatternOceanWave from '../assets/images/game_pattern_ocean_wave.svg';
import gamePatternNightGarden from '../assets/images/game_pattern_night_garden.svg';
import gamePatternCakeParty from '../assets/images/game_pattern_cake_party.svg';
import gamePatternAbcGarden from '../assets/images/game_pattern_abc_garden.svg';
import gamePatternMixedMaster from '../assets/images/game_pattern_mixed_master.svg';

// 10 exact theme memory card-matching SVG covers
import gameMemFruits from '../assets/images/game_mem_fruits.svg';
import gameMemWeather from '../assets/images/game_mem_weather.svg';
import gameMemGarden from '../assets/images/game_mem_garden.svg';
import gameMemSnacks from '../assets/images/game_mem_snacks.svg';
import gameMemFarm from '../assets/images/game_mem_farm.svg';
import gameMemOcean from '../assets/images/game_mem_ocean.svg';
import gameMemItems from '../assets/images/game_mem_items.svg';
import gameMemStars from '../assets/images/game_mem_stars.svg';
import gameMemTransport from '../assets/images/game_mem_transport.svg';
import gameMemFeelings from '../assets/images/game_mem_feelings.svg';

// 9 dedicated Action Co-Play covers (6 generated gouache + 3 bespoke SVG)
import gameTreePose from '../assets/images/game_tree_pose_1797990515670.jpg';
import gameFrogJump from '../assets/images/game_frog_jump_1797990513457.jpg';
import gamePenguinWaddle from '../assets/images/game_penguin_waddle_1797990515371.jpg';
import gameStraightLineWalk from '../assets/images/game_straight_line_walk_1797990516242.jpg';
import gameFamilyHug from '../assets/images/game_family_hug_1797990516109.jpg';
import gameAirplaneFly from '../assets/images/game_airplane_fly_1797990516125.jpg';
import gameRedHunt from '../assets/images/game_red_hunt.svg';
import gameBlueHunt from '../assets/images/game_blue_hunt.svg';
import gameCatTiptoe from '../assets/images/game_cat_tiptoe.svg';

/**
 * Exact 1-to-1 curated storybook cover map for all 100 Arena Main games
 * so every single game card and game banner accurately reflects its content.
 */
const GAME_COVER_BY_ID: Record<string, string> = {
  // === 20 QUIZ GAMES (ag-001 to ag-020) ===
  'ag-001': gameFarmAnimals,        // Tebak Suara Hewan Ternak
  'ag-002': gameFruitsVeggies,      // Tebak Buah Warna-Warni
  'ag-003': gameSkyWeather,         // Siapa di Balik Langit?
  'ag-004': gameBodyRhythm,         // Bagian Tubuh & Fungsinya
  'ag-005': gameProfessionsManners, // Teman Profesi Sekitar Kita
  'ag-006': gamePoliteWords,        // Kata Sopan Setiap Hari
  'ag-007': gameHomeRooms,          // Rumahku & Ruangan
  'ag-008': gameVehicles,           // Kendaraan & Tempatnya
  'ag-009': gamePatternCover,       // Tebak Bentuk di Rumah
  'ag-010': gameSkyWeather,         // Cuaca & Perlengkapannya
  'ag-011': gameSafariAnimals,      // Apa yang Dimakan Hewan?
  'ag-012': gameFeelings,           // Mengenal Perasaan Kita
  'ag-013': gameHomeRooms,          // Rutinitas Pagi & Malam
  'ag-014': gameNatureGarden,       // Alam & Tumbuhan Hijau
  'ag-015': gameHomeRooms,          // Suara Sekitar Rumah
  'ag-016': gameOpposites,          // Lawan Kata Sederhana
  'ag-017': gameSafariAnimals,      // Hewan Besar vs Kecil
  'ag-018': gameProfessionsManners, // Bahasa Inggris Ceria
  'ag-019': gameHomeRooms,          // Keamanan di Rumah
  'ag-020': gameSkyWeather,         // Kuis Warna Pelangi

  // === 20 COUNTING GAMES (ag-021 to ag-040) ===
  'ag-021': gameFruitsVeggies,      // Hitung Apel Merah
  'ag-022': gameSkyWeather,         // Hitung Bintang Malam
  'ag-023': gameFruitsVeggies,      // Hitung Jeruk Segar
  'ag-024': gameNatureGarden,       // Hitung Daun Taman
  'ag-025': gameNatureGarden,       // Hitung Bunga Mekar
  'ag-026': gameSkyWeather,         // Hitung Tetes Hujan
  'ag-027': gameFruitsVeggies,      // Hitung Buah Pir
  'ag-028': gameCountingCover,      // Hitung Biskuit Sore
  'ag-029': gameFruitsVeggies,      // Hitung Anggur Ungu
  'ag-030': gameSkyWeather,         // Hitung Matahari Pagi
  'ag-031': gameFruitsVeggies,      // Keranjang Apel Besar
  'ag-032': gameSkyWeather,         // Payung Warna Langit
  'ag-033': gameSkyWeather,         // Awan Putih Melayang
  'ag-034': gameNatureGarden,       // Batu Sungai Halus
  'ag-035': gamePartyHats,          // Topi Pesta Kecil
  'ag-036': gameSkyWeather,         // Bintang Emas Juara
  'ag-037': gameFruitsVeggies,      // Jeruk di Pasar Mini
  'ag-038': gameNatureGarden,       // Daun Gugur Musim
  'ag-039': gameNatureGarden,       // Bunga Hadiah Ibu
  'ag-040': gameCountingCover,      // Tantangan Biskuit 10

  // === 15 SORTING GAMES (ag-041 to ag-055) ===
  'ag-041': gameSafariAnimals,      // Besar vs Kecil
  'ag-042': gameSkyWeather,         // Panas vs Dingin
  'ag-043': gameSortingCover,       // Keras vs Lembut
  'ag-044': gameVehicles,           // Cepat vs Lambat
  'ag-045': gameHomeRooms,          // Di Dalam vs Di Luar
  'ag-046': gameFruitsVeggies,      // Manis vs Asam
  'ag-047': gameNatureGarden,       // Hidup vs Benda Mati
  'ag-048': gameOceanLife,          // Darat vs Laut
  'ag-049': gameSafariAnimals,      // Terbang vs Berjalan
  'ag-050': gameSortingCover,       // Mainan vs Makanan
  'ag-051': gameHomeRooms,          // Bersih vs Perlu Dicuci
  'ag-052': gameSkyWeather,         // Siang vs Malam
  'ag-053': gameFruitsVeggies,      // Buah vs Sayur
  'ag-054': gameSortingCover,       // Berat vs Ringan
  'ag-055': gameBodyRhythm,         // Suara Pelan vs Keras

  // === 15 PATTERN GAMES (ag-056 to ag-070) ===
  'ag-056': gamePatternAbRainbow,    // Pola Pelangi AB #1
  'ag-057': gamePatternStarSquare,   // Pola Bintang & Kotak
  'ag-058': gamePatternSkyLeaf,      // Pola Langit & Daun
  'ag-059': gamePatternGardenFlower, // Pola Bunga Taman
  'ag-060': gamePatternAabLime,      // Pola AAB Hijau Muda
  'ag-061': gamePatternAabOrange,    // Pola AAB Oranye
  'ag-062': gamePatternAbbCheerful,  // Pola ABB Ceria
  'ag-063': gamePatternAbc3Colors,   // Pola ABC 3 Warna
  'ag-064': gamePatternStarTrain,    // Pola Kereta Bintang
  'ag-065': gamePatternShapeTower,   // Pola Menara Bentuk
  'ag-066': gamePatternOceanWave,    // Pola Gelombang Laut
  'ag-067': gamePatternNightGarden,  // Pola Taman Malam
  'ag-068': gamePatternCakeParty,    // Pola Pesta Kue
  'ag-069': gamePatternAbcGarden,    // Pola ABC Kebun
  'ag-070': gamePatternMixedMaster,  // Pola Campuran Ahli

  // === 10 MEMORY GAMES (ag-071 to ag-080) ===
  'ag-071': gameMemFruits,          // Memori Buah Manis
  'ag-072': gameMemWeather,         // Memori Cuaca Langit
  'ag-073': gameMemGarden,          // Memori Taman Hijau
  'ag-074': gameMemSnacks,          // Memori Camilan Sore
  'ag-075': gameMemFarm,            // Memori Hewan Ternak
  'ag-076': gameMemOcean,           // Memori Hewan Laut
  'ag-077': gameMemItems,           // Memori Perlengkapan
  'ag-078': gameMemStars,           // Memori Bintang Cerah
  'ag-079': gameMemTransport,       // Memori Transportasi
  'ag-080': gameMemFeelings,        // Memori Perasaan

  // === 20 ACTION CO-PLAY GAMES (ag-081 to ag-100) ===
  'ag-081': gameFrogJump,           // Lompat Katak Ceria
  'ag-082': gameTreePose,           // Pose Pohon Tenang
  'ag-083': gameNatureGarden,       // Napas Kupu-Kupu
  'ag-084': gameBodyRhythm,         // Tepuk Ritme 1-2-3
  'ag-085': gameBodyRhythm,         // Patung Beku Ceria
  'ag-086': gameCatTiptoe,          // Jalan Jinjit Kucing
  'ag-087': gameSafariAnimals,      // Gajah Mengayun Belalai
  'ag-088': gameBodyRhythm,         // Senam Jari Laba-Laba
  'ag-089': gameRedHunt,            // Berburu Benda Merah
  'ag-090': gameBlueHunt,           // Berburu Benda Biru
  'ag-091': gameAirplaneFly,        // Terbang Seperti Pesawat
  'ag-092': gamePenguinWaddle,      // Penguin Goyang Lucu
  'ag-093': gameSkyWeather,         // Regangkan Langit & Bumi
  'ag-094': gameFacialExpressions,  // Tebak Ekspresi Wajah
  'ag-095': gameStraightLineWalk,   // Jalan Garis Lurus
  'ag-096': gameBodyRhythm,         // Konser Tepuk & Kaki
  'ag-097': gameFamilyHug,          // Pelukan Hangat Keluarga
  'ag-098': gameSkyWeather,         // Tiru Suara Hujan
  'ag-099': gameBodyRhythm,         // Lompat Bintang Mini
  'ag-100': gameHomeRooms,          // Berburu 3 Benda Lembut
};

export function getArenaGameImage(game: ArenaGame): string {
  return GAME_COVER_BY_ID[game.id] ?? gameMemoryCover;
}
