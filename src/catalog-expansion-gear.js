const equipment = [
  {
    id: 'g-belt', name: '10MM Lever Belt', brand: 'Gymreapers',
    source: 'https://www.gymreapers.com/products/10mm-lever-belt-black-leather',
    price: 669, variant: 'Black leather', size: '10 mm',
    photoLabels: ['Belt from three quarters', 'Lever closure', 'Outer face', 'Buckle and stitching detail', 'Embossed leather detail'],
    copy: {
      pl: { variant: 'Czarna skóra', description: 'Pas do treningu siłowego z licowej skóry bydlęcej. Dźwignia pozwala zapiąć i zwolnić pas jednym ruchem.', details: ['Grubość 10 mm', 'Skórzany korpus i klamra dźwigniowa'] },
      en: { description: 'A full-grain leather belt for strength training with a lever buckle you can open or close in one movement.', details: ['10 mm thickness', 'Bovine leather body and lever closure'] },
      ru: { variant: 'Чёрная кожа', size: '10 мм', description: 'Пояс для силовых тренировок из натуральной кожи. Рычажная пряжка открывается и закрывается одним движением.', details: ['Толщина 10 мм', 'Кожаный пояс с рычажной пряжкой'] },
    },
  },
  {
    id: 'g-knee-sleeves', name: '5MM Knee Sleeves', brand: 'Gymreapers',
    source: 'https://www.gymreapers.com/products/5mm-knee-sleeves',
    price: 189, variant: 'Black / black', size: '5 mm',
    photoLabels: ['Pair of knee sleeves', 'Neoprene and seam detail', 'Putting on a sleeve', 'Sleeves during a lift', 'Sleeves worn in the gym'],
    copy: {
      pl: { variant: 'Czarne', description: 'Profilowane rękawy neoprenowe na kolana, z nylonową warstwą zewnętrzną i wzmocnionymi szwami.', details: ['Neopren 5 mm', 'Dwie sztuki w zestawie'] },
      en: { description: 'Contoured knee sleeves made from 5 mm neoprene with a nylon exterior and reinforced seams.', details: ['5 mm neoprene', 'Set of two sleeves'] },
      ru: { variant: 'Чёрные', size: '5 мм', description: 'Анатомические неопреновые наколенники с нейлоновым внешним слоем и усиленными швами.', details: ['Неопрен толщиной 5 мм', 'Два наколенника в комплекте'] },
    },
  },
  {
    id: 'g-training-bag', name: 'Gym Duffle 31L', brand: 'Gymreapers',
    source: 'https://www.gymreapers.com/products/basic-gym-duffle-31l-navy',
    price: 179, variant: 'Navy', size: '31 L',
    photoLabels: ['Duffle front', 'Duffle from three quarters', 'Open main compartment', 'Duffle from above', 'Shoulder strap clip'],
    copy: {
      pl: { variant: 'Granatowa', size: '31 l', description: 'Torba na codzienny trening z szerokim otwarciem głównej komory i kieszeniami zapinanymi na zamki.', details: ['Pojemność 31 l', 'Odpinany pasek na ramię', 'Wzmocnione dno'] },
      en: { description: 'An everyday training holdall with a wide opening and zipped pockets to keep small items separate.', details: ['31 L capacity', 'Detachable padded shoulder strap', 'Reinforced base'] },
      ru: { variant: 'Тёмно-синяя', size: '31 л', description: 'Сумка для тренировок с широким основным отделением и карманами на молнии.', details: ['Объём 31 л', 'Съёмный наплечный ремень', 'Усиленное дно'] },
    },
  },
  {
    id: 'g-wrist-wraps', name: 'Wrist Wraps', brand: 'REP Fitness',
    source: 'https://repfitness.com/products/wrist-wraps',
    price: 79, variant: 'Black', size: '18 in / 46 cm',
    photoLabels: ['Pair of wraps', 'Wrap being fastened', 'Wraps worn on the wrist', 'Wraps holding a pull-up bar', 'Wraps during a bench press'],
    copy: {
      pl: { variant: 'Czarne', size: '46 cm', description: 'Elastyczne owijki na nadgarstki z pętlą na kciuk i zapięciem na rzep.', details: ['Długość około 46 cm', 'Osobno oznaczona lewa i prawa owijka'] },
      en: { description: 'Stretch wrist wraps with thumb loops and an adjustable hook-and-loop fastening.', details: ['18 in long', 'Left and right wraps are marked'] },
      ru: { variant: 'Чёрные', size: '46 см', description: 'Эластичные кистевые бинты с петлёй для большого пальца и регулируемой застёжкой-липучкой.', details: ['Длина около 46 см', 'Левый и правый бинт имеют маркировку'] },
    },
  },
  {
    id: 'g-kettlebell', name: 'Prime Kettlebells', brand: 'Fringe Sport',
    source: 'https://www.fringesport.com/products/prime-kettlebells-by-fringe-sport',
    price: 259, variant: 'Cast iron', size: '12–32 kg range',
    photoLabels: ['Prime kettlebell from the front', 'Red weight marking', 'Yellow weight marking', 'Overhead training outdoors', 'Kettlebell used outdoors'],
    copy: {
      pl: { variant: 'Żeliwo', size: 'Warianty 12–32 kg', description: 'Żeliwne odważniki kulowe odlewane w jednym kawałku. Kolorowe pierścienie przy uchwycie ułatwiają odróżnienie obciążeń.', details: ['Matowa powłoka proszkowa', 'Galeria pokazuje kilka wariantów wagowych'] },
      en: { description: 'One-piece cast iron kettlebells with weight-coded rings by the handle.', details: ['Matte powder coat', 'Gallery shows several weight variants'] },
      ru: { variant: 'Чугун', size: 'Варианты 12–32 кг', description: 'Цельнолитые чугунные гири. Цветные кольца возле ручки помогают различать вес.', details: ['Матовое порошковое покрытие', 'В галерее показаны разные варианты веса'] },
    },
  },
  {
    id: 'g-dumbbell', name: 'Silverback Dumbbell Set', brand: 'Fringe Sport',
    source: 'https://www.fringesport.com/products/silverback-rubber-dumbbells-complete-set-5lb-50lb',
    price: 2999, variant: 'Rubber hex', size: '5–50 lb pairs',
    photoLabels: ['Dumbbell set on display', 'Weight head detail', 'Textured rubber grip', 'Dumbbells during a squat', 'Dumbbell weights arranged in rows'],
    copy: {
      pl: { variant: 'Guma, sześciokątne', size: 'Pary 5–50 lb', description: 'Zestaw hantli z sześciokątnymi głowicami i ryflowanymi uchwytami. Kolejne pary różnią się wagą o 5 lb.', details: ['Zakres 5–50 lb na hantel', 'Stojak widoczny na zdjęciach jest sprzedawany osobno'] },
      en: { description: 'A set of hex-head rubber dumbbells with textured grips. The pairs advance in 5 lb steps.', details: ['5–50 lb per dumbbell', 'Rack shown in photographs is sold separately'] },
      ru: { variant: 'Резиновые, шестигранные', size: 'Пары 5–50 фунтов', description: 'Набор гантелей с шестигранными головками и рифлёными ручками. Вес каждой следующей пары больше на 5 фунтов.', details: ['5–50 фунтов на гантель', 'Стойка на фотографиях продаётся отдельно'] },
    },
  },
  {
    id: 'g-mat', name: 'Foam Fitness Mat', brand: 'Titan Fitness',
    source: 'https://titan.fitness/products/foam-fitness-mat',
    price: 299, variant: 'Black', size: '183 × 91 cm',
    photoLabels: ['Mat and storage bag', 'Mat rolled out flat', 'Textured underside', 'Mat in use', 'Rolled mat'],
    copy: {
      pl: { variant: 'Czarna', description: 'Szeroka mata do ćwiczeń na podłodze z piankowym rdzeniem i fakturowanym spodem.', details: ['Około 183 × 91 cm', 'Pokrowiec do przenoszenia w zestawie'] },
      en: { description: 'A roomy floor exercise mat with a foam core and a textured underside.', details: ['Approximately 183 × 91 cm', 'Includes a storage bag'] },
      ru: { variant: 'Чёрный', size: '183 × 91 см', description: 'Широкий коврик для упражнений на полу с пенным наполнителем и фактурным нижним слоем.', details: ['Около 183 × 91 см', 'В комплекте чехол для переноски'] },
    },
  },
  {
    id: 'g-foam-roller', name: 'High Density Foam Roller', brand: 'REP Fitness',
    source: 'https://repfitness.com/products/high-density-foam-roller',
    price: 129, variant: 'Black', size: '14 in / 36 cm',
    photoLabels: ['Foam roller from three quarters', 'Roller upright', 'Textured surface detail', 'Roller under a calf', 'Roller in use'],
    copy: {
      pl: { variant: 'Czarny', size: '36 cm', description: 'Twardy wałek do automasażu z pianki EVA. Wypustki pokrywają cały obwód i nadają mu wyraźną fakturę.', details: ['Długość około 36 cm', 'Pianka EVA o dużej gęstości'] },
      en: { description: 'A firm EVA foam roller with raised peaks along the full circumference.', details: ['14 in long', 'High-density EVA foam'] },
      ru: { variant: 'Чёрный', size: '36 см', description: 'Жёсткий ролик для самомассажа из пены EVA с рельефными выступами по всей окружности.', details: ['Длина около 36 см', 'Пена EVA высокой плотности'] },
    },
  },
  {
    id: 'g-parallettes', name: 'Parallette Bars', brand: 'REP Fitness',
    source: 'https://repfitness.com/products/parallette-bars',
    price: 429, variant: 'Matte black', size: '1 pair',
    photoLabels: ['Pair of parallette bars', 'Hand on the steel bar', 'Seated exercise on the bars', 'Push-up setup', 'Handstand on the bars'],
    copy: {
      pl: { variant: 'Matowe czarne', size: '1 para', description: 'Para stalowych poręczy do kalisteniki i ćwiczeń z masą ciała, na przykład pompek i podporów.', details: ['Dwie poręcze w zestawie', 'Matowe malowanie proszkowe'] },
      en: { description: 'A pair of steel parallettes for floor-based bodyweight training, including push-ups and support holds.', details: ['Two bars included', 'Matte powder-coated steel'] },
      ru: { variant: 'Матовые чёрные', size: '1 пара', description: 'Пара стальных паралетсов для тренировок с собственным весом, включая отжимания и удержания.', details: ['Две опоры в комплекте', 'Сталь с матовым порошковым покрытием'] },
    },
  },
  {
    id: 'g-massage-balls', name: 'Cork Massage Ball Set', brand: 'REP Fitness',
    source: 'https://repfitness.com/products/cork-massage-ball-set',
    price: 109, variant: 'Natural cork', size: '3 pieces',
    photoLabels: ['All three cork balls', 'Ball used under a foot', 'Ball used on a mat', 'Storage pouch', 'Cork texture close-up'],
    copy: {
      pl: { variant: 'Naturalny korek', size: '3 szt.', description: 'Trzy twarde piłki korkowe do automasażu, w różnych rozmiarach i z miękkim woreczkiem do przechowywania.', details: ['Średnice 5, 6 i 8 cm', 'Naturalny korek', 'Woreczek w zestawie'] },
      en: { description: 'Three firm cork massage balls in different diameters, supplied with a storage pouch.', details: ['5, 6 and 8 cm diameters', 'Natural cork', 'Pouch included'] },
      ru: { variant: 'Натуральная пробка', size: '3 шт.', description: 'Три жёстких пробковых мяча разного диаметра для самомассажа, с мешочком для хранения.', details: ['Диаметр 5, 6 и 8 см', 'Натуральная пробка', 'Мешочек в комплекте'] },
    },
  },
]

export const gearExpansion = equipment.map((product) => ({
  ...product,
  images: product.photoLabels.map((_, index) => `./assets/catalog/${product.id}-${index + 1}.webp`),
}))
