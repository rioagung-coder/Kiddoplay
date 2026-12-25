import spriteAnimalsA from '../../assets/images/sprite_animals_a.jpg';
import spriteAnimalsB from '../../assets/images/sprite_animals_b.jpg';
import spriteFood from '../../assets/images/sprite_food.jpg';
import spriteMealsNature from '../../assets/images/sprite_meals_nature.jpg';
import spriteVehiclesNature2 from '../../assets/images/sprite_vehicles_nature2.jpg';
import spriteObjectsDaily from '../../assets/images/sprite_objects_daily.jpg';
import spriteIndonesia from '../../assets/images/sprite_indonesia.jpg';
import spriteProfessions from '../../assets/images/sprite_professions.jpg';

export type SpriteSheetId =
  | 'animals_a'
  | 'animals_b'
  | 'food'
  | 'meals_nature'
  | 'vehicles_nature2'
  | 'objects_daily'
  | 'indonesia'
  | 'professions';

export interface IllustratedTileSpec {
  sheet: SpriteSheetId;
  row: 0 | 1 | 2 | 3;
  col: 0 | 1 | 2 | 3;
}

const SHEET_URLS: Record<SpriteSheetId, string> = {
  animals_a: spriteAnimalsA,
  animals_b: spriteAnimalsB,
  food: spriteFood,
  meals_nature: spriteMealsNature,
  vehicles_nature2: spriteVehiclesNature2,
  objects_daily: spriteObjectsDaily,
  indonesia: spriteIndonesia,
  professions: spriteProfessions,
};

/**
 * Master catalog of 112 real-element Montessori storybook watercolor icons
 * sliced cleanly from edge-to-edge 4x4 sprite atlases.
 */
export const ILLUSTRATED_ICONS = {
  // === Sheet 1: animals_a ===
  cat: { sheet: 'animals_a', row: 0, col: 0 },
  dog: { sheet: 'animals_a', row: 0, col: 1 },
  cow: { sheet: 'animals_a', row: 0, col: 2 },
  duck: { sheet: 'animals_a', row: 0, col: 3 },
  chicken: { sheet: 'animals_a', row: 1, col: 0 },
  goat: { sheet: 'animals_a', row: 1, col: 1 },
  sheep: { sheet: 'animals_a', row: 1, col: 2 },
  horse: { sheet: 'animals_a', row: 1, col: 3 },
  rabbit: { sheet: 'animals_a', row: 2, col: 0 },
  elephant: { sheet: 'animals_a', row: 2, col: 1 },
  lion: { sheet: 'animals_a', row: 2, col: 2 },
  giraffe: { sheet: 'animals_a', row: 2, col: 3 },
  frog: { sheet: 'animals_a', row: 3, col: 0 },
  deer: { sheet: 'animals_a', row: 3, col: 1 },
  cheetah: { sheet: 'animals_a', row: 3, col: 2 },
  zebra: { sheet: 'animals_a', row: 3, col: 3 },

  // === Sheet 2: animals_b ===
  fish: { sheet: 'animals_b', row: 0, col: 0 },
  whale: { sheet: 'animals_b', row: 0, col: 1 },
  dolphin: { sheet: 'animals_b', row: 0, col: 2 },
  octopus: { sheet: 'animals_b', row: 0, col: 3 },
  crab: { sheet: 'animals_b', row: 1, col: 0 },
  turtle: { sheet: 'animals_b', row: 1, col: 1 },
  penguin: { sheet: 'animals_b', row: 1, col: 2 },
  bird: { sheet: 'animals_b', row: 1, col: 3 },
  eagle: { sheet: 'animals_b', row: 2, col: 0 },
  butterfly: { sheet: 'animals_b', row: 2, col: 1 },
  bee: { sheet: 'animals_b', row: 2, col: 2 },
  ant: { sheet: 'animals_b', row: 2, col: 3 },
  snail: { sheet: 'animals_b', row: 3, col: 0 },
  caterpillar: { sheet: 'animals_b', row: 3, col: 1 },
  spider: { sheet: 'animals_b', row: 3, col: 2 },
  teddy: { sheet: 'animals_b', row: 3, col: 3 },

  // === Sheet 3: food ===
  apple: { sheet: 'food', row: 0, col: 0 },
  orange: { sheet: 'food', row: 0, col: 1 },
  banana: { sheet: 'food', row: 0, col: 2 },
  grapes: { sheet: 'food', row: 0, col: 3 },
  watermelon: { sheet: 'food', row: 1, col: 0 },
  mango: { sheet: 'food', row: 1, col: 1 },
  pear: { sheet: 'food', row: 1, col: 2 },
  lemon: { sheet: 'food', row: 1, col: 3 },
  lime: { sheet: 'food', row: 2, col: 0 },
  starfruit: { sheet: 'food', row: 2, col: 1 },
  carrot: { sheet: 'food', row: 2, col: 2 },
  broccoli: { sheet: 'food', row: 2, col: 3 },
  spinach: { sheet: 'food', row: 3, col: 0 },
  corn: { sheet: 'food', row: 3, col: 1 },
  tomato: { sheet: 'food', row: 3, col: 2 },
  pineapple: { sheet: 'food', row: 3, col: 3 },

  // === Sheet 4: meals_nature ===
  bread: { sheet: 'meals_nature', row: 0, col: 0 },
  cheese: { sheet: 'meals_nature', row: 0, col: 1 },
  honey: { sheet: 'meals_nature', row: 0, col: 2 },
  cookie: { sheet: 'meals_nature', row: 0, col: 3 },
  pizza: { sheet: 'meals_nature', row: 1, col: 0 },
  soup: { sheet: 'meals_nature', row: 1, col: 1 },
  tea: { sheet: 'meals_nature', row: 1, col: 2 },
  date: { sheet: 'meals_nature', row: 1, col: 3 },
  sun: { sheet: 'meals_nature', row: 2, col: 0 },
  moon: { sheet: 'meals_nature', row: 2, col: 1 },
  cloud: { sheet: 'meals_nature', row: 2, col: 2 },
  rain: { sheet: 'meals_nature', row: 2, col: 3 },
  rainbow: { sheet: 'meals_nature', row: 3, col: 0 },
  star: { sheet: 'meals_nature', row: 3, col: 1 },
  tree: { sheet: 'meals_nature', row: 3, col: 2 },
  flower: { sheet: 'meals_nature', row: 3, col: 3 },

  // === Sheet 5: vehicles_nature2 ===
  car: { sheet: 'vehicles_nature2', row: 0, col: 0 },
  bus: { sheet: 'vehicles_nature2', row: 0, col: 1 },
  plane: { sheet: 'vehicles_nature2', row: 0, col: 2 },
  helicopter: { sheet: 'vehicles_nature2', row: 0, col: 3 },
  boat: { sheet: 'vehicles_nature2', row: 1, col: 0 },
  train: { sheet: 'vehicles_nature2', row: 1, col: 1 },
  bike: { sheet: 'vehicles_nature2', row: 1, col: 2 },
  pedicab: { sheet: 'vehicles_nature2', row: 1, col: 3 },
  leaf: { sheet: 'vehicles_nature2', row: 2, col: 0 },
  drop: { sheet: 'vehicles_nature2', row: 2, col: 1 },
  wave: { sheet: 'vehicles_nature2', row: 2, col: 2 },
  pebble: { sheet: 'vehicles_nature2', row: 2, col: 3 },
  ice: { sheet: 'vehicles_nature2', row: 3, col: 0 },
  lightning: { sheet: 'vehicles_nature2', row: 3, col: 1 },
  fire: { sheet: 'vehicles_nature2', row: 3, col: 2 },
  sprout: { sheet: 'vehicles_nature2', row: 3, col: 3 },

  // === Sheet 6: objects_daily ===
  umbrella: { sheet: 'objects_daily', row: 0, col: 0 },
  house: { sheet: 'objects_daily', row: 0, col: 1 },
  book: { sheet: 'objects_daily', row: 0, col: 2 },
  ball: { sheet: 'objects_daily', row: 0, col: 3 },
  balloon: { sheet: 'objects_daily', row: 1, col: 0 },
  hat: { sheet: 'objects_daily', row: 1, col: 1 },
  shoe: { sheet: 'objects_daily', row: 1, col: 2 },
  shirt: { sheet: 'objects_daily', row: 1, col: 3 },
  sock: { sheet: 'objects_daily', row: 2, col: 0 },
  pillow: { sheet: 'objects_daily', row: 2, col: 1 },
  soap: { sheet: 'objects_daily', row: 2, col: 2 },
  toothbrush: { sheet: 'objects_daily', row: 2, col: 3 },
  clock: { sheet: 'objects_daily', row: 3, col: 0 },
  lamp: { sheet: 'objects_daily', row: 3, col: 1 },
  plate: { sheet: 'objects_daily', row: 3, col: 2 },
  drum: { sheet: 'objects_daily', row: 3, col: 3 },

  // === Sheet 7: indonesia (bonus fauna & flora Nusantara) ===
  orangutan: { sheet: 'indonesia', row: 0, col: 0 },
  komodo: { sheet: 'indonesia', row: 0, col: 1 },
  tiger: { sheet: 'indonesia', row: 0, col: 2 },
  cendrawasih: { sheet: 'indonesia', row: 0, col: 3 },
  elephantId: { sheet: 'indonesia', row: 1, col: 0 },
  rhino: { sheet: 'indonesia', row: 1, col: 1 },
  jalakBali: { sheet: 'indonesia', row: 1, col: 2 },
  hornbill: { sheet: 'indonesia', row: 1, col: 3 },
  rafflesia: { sheet: 'indonesia', row: 2, col: 0 },
  pitcherPlant: { sheet: 'indonesia', row: 2, col: 1 },
  orchid: { sheet: 'indonesia', row: 2, col: 2 },
  jasmine: { sheet: 'indonesia', row: 2, col: 3 },
  corpseFlower: { sheet: 'indonesia', row: 3, col: 0 },
  banyan: { sheet: 'indonesia', row: 3, col: 1 },
  fern: { sheet: 'indonesia', row: 3, col: 2 },
  bananaTree: { sheet: 'indonesia', row: 3, col: 3 },

  // === Sheet 8: professions (16 real Indonesian professions) ===
  teacher: { sheet: 'professions', row: 0, col: 0 },
  doctor: { sheet: 'professions', row: 0, col: 1 },
  firefighter: { sheet: 'professions', row: 0, col: 2 },
  police: { sheet: 'professions', row: 0, col: 3 },
  farmer: { sheet: 'professions', row: 1, col: 0 },
  fisherman: { sheet: 'professions', row: 1, col: 1 },
  pilot: { sheet: 'professions', row: 1, col: 2 },
  machinist: { sheet: 'professions', row: 1, col: 3 },
  chef: { sheet: 'professions', row: 2, col: 0 },
  nurse: { sheet: 'professions', row: 2, col: 1 },
  postman: { sheet: 'professions', row: 2, col: 2 },
  architect: { sheet: 'professions', row: 2, col: 3 },
  painter: { sheet: 'professions', row: 3, col: 0 },
  vet: { sheet: 'professions', row: 3, col: 1 },
  scientist: { sheet: 'professions', row: 3, col: 2 },
  tailor: { sheet: 'professions', row: 3, col: 3 },
} as const satisfies Record<string, IllustratedTileSpec>;

export type IllustratedIconId = keyof typeof ILLUSTRATED_ICONS;

interface IllustratedIconTileProps {
  id: IllustratedIconId;
  size?: number;
  framed?: boolean;
  className?: string;
}

export function IllustratedIconTile({
  id,
  size = 44,
  framed = true,
  className = '',
}: IllustratedIconTileProps) {
  const tile = ILLUSTRATED_ICONS[id];
  const src = SHEET_URLS[tile.sheet];
  const isTiny = size < 28;

  if (!framed) {
    return (
      <span
        className={`relative inline-block overflow-hidden rounded-[20%] bg-[#F7F3EB] shrink-0 select-none ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute max-w-none pointer-events-none select-none"
          style={{
            width: '400%',
            height: '400%',
            left: `${-tile.col * 100}%`,
            top: `${-tile.row * 100}%`,
          }}
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-block bg-[#FFFDF9] border border-[#D9CBB4] shadow-[0_1px_2px_rgba(38,70,83,0.08)] shrink-0 select-none ${
        isTiny ? 'rounded-[22%] p-[1px]' : 'rounded-[24%] p-[2px]'
      } ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span className="relative block w-full h-full rounded-[18%] overflow-hidden bg-[#F7F3EB]">
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute max-w-none pointer-events-none select-none"
          style={{
            width: '400%',
            height: '400%',
            left: `${-tile.col * 100}%`,
            top: `${-tile.row * 100}%`,
          }}
        />
      </span>
    </span>
  );
}

/**
 * Prioritized Indonesian + English matcher mapping any game item label to its
 * authentic real-element illustrated icon tile (zero substring collisions).
 */
const LABEL_TO_ICON_RULES: Array<[RegExp, IllustratedIconId]> = [
  // Authentic Professions first (never fall back to tools/vehicles/books)
  [/dokter hewan|\bvet\b|\bveterinarian\b/, 'vet'],
  [/\bdokter\b|\bdoctor\b/, 'doctor'],
  [/\bguru\b|\bteacher\b/, 'teacher'],
  [/pemadam|\bfirefighter\b/, 'firefighter'],
  [/\bpolisi\b|\bpolice\b/, 'police'],
  [/\bpetani\b|\bfarmer\b/, 'farmer'],
  [/\bnelayan\b|\bfisherman\b/, 'fisherman'],
  [/\bpilot\b/, 'pilot'],
  [/\bmasinis\b|\bmachinist\b/, 'machinist'],
  [/\bkoki\b|\bchef\b/, 'chef'],
  [/\bperawat\b|\bnurse\b/, 'nurse'],
  [/tukang pos|kurir pos|\bkurir\b|\bpostman\b|\bcourier\b/, 'postman'],
  [/\barsitek\b|\barchitect\b/, 'architect'],
  [/\bpelukis\b|\bpainter\b|\bartist\b/, 'painter'],
  [/\bilmuwan\b|\bscientist\b/, 'scientist'],
  [/\bpenjahit\b|\btailor\b/, 'tailor'],

  // Multi-word / priority disambiguation rules first
  [/pohon pisang/, 'bananaTree'],
  [/pohon beringin|\bberingin\b/, 'banyan'],
  [/bunga bangkai/, 'corpseFlower'],
  [/kantong semar/, 'pitcherPlant'],
  [/anggrek/, 'orchid'],
  [/melati/, 'jasmine'],
  [/rafflesia/, 'rafflesia'],
  [/pakis/, 'fern'],
  [/orangutan|\bmonyet\b|\bmonkey\b/, 'orangutan'],
  [/komodo|\bkadal\b/, 'komodo'],
  [/harimau|\btiger\b|\bmacan\b/, 'tiger'],
  [/cendrawasih/, 'cendrawasih'],
  [/jalak bali|\bjalak\b/, 'jalakBali'],
  [/rangkong/, 'hornbill'],
  [/badak|\brhino\b/, 'rhino'],
  [/es batu|\bsalju\b|\bdingin\b|\bkulkas\b|\bice\b|\bsnow\b/, 'ice'],
  [/segitiga pizza|\bpizza\b/, 'pizza'],
  [/kaus kaki|\bsock\b/, 'sock'],
  [/jeruk nipis|\blime\b/, 'lime'],
  [/tetes lemon|\blemon\b|\basam\b/, 'lemon'],
  [/mangkuk sup|sendok sup|\bsup\b|\bsoup\b/, 'soup'],
  [/sikat|gigi|toothbrush/, 'toothbrush'],
  [/bantal|selimut|\bpillow\b/, 'pillow'],
  [/pelangi|\brainbow\b/, 'rainbow'],
  [/jam bulat|jam dinding|\bjam\b|\balarm\b|\bclock\b|\bwaktu\b/, 'clock'],
  [/lumba-lumba|\bdolphin\b/, 'dolphin'],
  [/laba-laba|\bspider\b/, 'spider'],
  [/kupu-kupu|\bkupu\b|\bbutterfly\b/, 'butterfly'],
  [/kura-kura|\bkura\b|\bturtle\b/, 'turtle'],
  [/\bbayam\b|\bspinach\b/, 'spinach'],
  [/\bayam\b|\bchicken\b|\bpetok\b/, 'chicken'],
  [/\bberuang\b|\bboneka\b|\bbear\b|\bteddy\b/, 'teddy'],
  [/\bhelikopter\b|\bhelicopter\b/, 'helicopter'],
  [/\bbecak\b|\bpedicab\b/, 'pedicab'],
  [/\bpesawat\b|\bplane\b|\bairplane\b|\bterbang\b/, 'plane'],
  [/\bkereta\b|\btrain\b|\brel\b/, 'train'],
  [/\bkapal\b|\bboat\b|\bsailboat\b|\bship\b|\blayar\b/, 'boat'],
  [/\bsepeda\b|\bbike\b|\bbicycle\b|\bkayuh\b/, 'bike'],
  [/\bbus\b/, 'bus'],
  [/\bmobil\b|\bcar\b|\bklakson\b/, 'car'],
  [/\bpetir\b|\blightning\b/, 'lightning'],
  [/\bapi\b|\bpanas\b|\bkompor\b|\bfire\b/, 'fire'],
  [/\bhujan\b|\bgerimis\b|\bmendung\b|\brain\b|\brintik\b/, 'rain'],
  [/\bawan\b|\bkapas\b|\bcloud\b/, 'cloud'],
  [/\bmatahari\b|\bsiang\b|\bcerah\b|\bterang\b|\bpagi\b|\bsun\b/, 'sun'],
  [/\bbulan\b|\bmalam\b|\bmoon\b/, 'moon'],
  [/\bbintang\b|\bstar\b/, 'star'],
  [/\bombak\b|\blaut\b|\bwave\b/, 'wave'],
  [/\bbiji\b|\btanam\b|\bsawah\b|\btumbuh\b|\bsprout\b/, 'sprout'],

  // Animals (ID + EN)
  [/\bkucing\b|\bcat\b|\bmeong\b/, 'cat'],
  [/\banjing\b|\bdog\b|\bguk\b/, 'dog'],
  [/\bsapi\b|\bcow\b|\bmoo\b/, 'cow'],
  [/\bbebek\b|\bduck\b|\bkwek\b/, 'duck'],
  [/\bkambing\b|\bgoat\b|\bmbee\b/, 'goat'],
  [/\bdomba\b|\bsheep\b|\bbeee\b/, 'sheep'],
  [/\bkuda\b|\bhorse\b/, 'horse'],
  [/\bkelinci\b|\brabbit\b|\bbunny\b/, 'rabbit'],
  [/\bgajah\b|\belephant\b/, 'elephant'],
  [/\bsinga\b|\blion\b|\baum\b/, 'lion'],
  [/\bjerapah\b|\bgiraffe\b/, 'giraffe'],
  [/\bkatak\b|\bfrog\b|\bkodok\b|\bkwak\b/, 'frog'],
  [/\brusa\b|\bdeer\b/, 'deer'],
  [/\bcheetah\b/, 'cheetah'],
  [/\bzebra\b/, 'zebra'],
  [/\bikan\b|\bfish\b/, 'fish'],
  [/\bpaus\b|\bwhale\b/, 'whale'],
  [/\bgurita\b|\boctopus\b/, 'octopus'],
  [/\bkepiting\b|\bcrab\b/, 'crab'],
  [/\bpenguin\b/, 'penguin'],
  [/\belang\b|\beagle\b/, 'eagle'],
  [/\bburung\b|\bbird\b|\bcit\b/, 'bird'],
  [/\blebah\b|\bbee\b|\bbzz\b/, 'bee'],
  [/\bsemut\b|\bant\b/, 'ant'],
  [/\bsiput\b|\bsnail\b/, 'snail'],
  [/\bulat\b|\bcaterpillar\b/, 'caterpillar'],

  // Fruits, Vegetables & Foods
  [/\bapel\b|\bapple\b/, 'apple'],
  [/\bjeruk\b|\borange\b/, 'orange'],
  [/\bpisang\b|\bbanana\b/, 'banana'],
  [/\banggur\b|\bgrape/, 'grapes'],
  [/\bsemangka\b|\bwatermelon\b/, 'watermelon'],
  [/\bmangga\b|\bmango\b/, 'mango'],
  [/\bpir\b|\bpear\b/, 'pear'],
  [/\bbelimbing\b|\bstarfruit\b/, 'starfruit'],
  [/\bwortel\b|\bcarrot\b/, 'carrot'],
  [/\bbrokoli\b|\bbroccoli\b/, 'broccoli'],
  [/\bjagung\b|\bcorn\b/, 'corn'],
  [/\btomat\b|\btomato\b/, 'tomato'],
  [/\bnanas\b|\bpineapple\b/, 'pineapple'],
  [/\broti\b|\bbread\b/, 'bread'],
  [/\bkeju\b|\bcheese\b/, 'cheese'],
  [/\bmadu\b|\bhoney\b/, 'honey'],
  [/\bbiskuit\b|\bkue\b|\bcookie\b|\bcamilan\b|\bsnack\b|\blapar\b|\bpermen\b/, 'cookie'],
  [/\bteh\b|\btea\b|\bcangkir\b|\bsusu\b/, 'tea'],
  [/\bkurma\b|\bdate\b/, 'date'],

  // Nature & Plants
  [/\bpohon\b|\bhutan\b|\btaman\b|\bhalaman\b|\bkayu\b|\btree\b/, 'tree'],
  [/\bbunga\b|\bflower\b|\bmekar\b|\bnektar\b/, 'flower'],
  [/\bdaun\b|\bbambu\b|\brumput\b|\btanaman\b|\bleaf\b/, 'leaf'],
  [/\btetes\b|\bair\b|\bcuci\b|\bminum\b|\bhaus\b|\bdrop\b|\bwater\b|\bsiram\b/, 'drop'],
  [/\bbatu\b|\bpebble\b|\bstone\b/, 'pebble'],

  // Daily Objects, Clothes & Home
  [/\bpayung\b|\bumbrella\b/, 'umbrella'],
  [/\brumah\b|\batap\b|\bgarasi\b|\bteras\b|\bhouse\b|\bhome\b/, 'house'],
  [/\bbuku\b|\bbaca\b|\bkertas\b|\bsekolah\b|\bbook\b/, 'book'],
  [/\bbola\b|\broda\b|\bball\b|\byoyo\b/, 'ball'],
  [/\bbalon\b|\bballoon\b/, 'balloon'],
  [/\btopi\b|\bhat\b/, 'hat'],
  [/\bsepatu\b|\bsandal\b|\bshoe\b/, 'shoe'],
  [/\bbaju\b|\bkaus\b|\bjaket\b|\bkain\b|\bshirt\b/, 'shirt'],
  [/\bsabun\b|\bsoap\b|\bmandi\b/, 'soap'],
  [/\blampu\b|\blamp\b|\bcahaya\b/, 'lamp'],
  [/\bpiring\b|\bsendok\b|\bmangkuk\b|\bdapur\b|\bpanci\b|\bmakan\b|\bmasak\b|\bplate\b/, 'plate'],
  [/\bdrum\b|\bgong\b|\bmusik\b|\bkonser\b|\blagu\b|\bnada\b|\bxilofon\b/, 'drum'],
];

export function matchIllustratedIcon(rawLabel: string): IllustratedIconId | null {
  const key = rawLabel.toLowerCase();
  for (const [re, id] of LABEL_TO_ICON_RULES) {
    if (re.test(key)) return id;
  }
  return null;
}
