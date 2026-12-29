// ТЕКСТИ, ЦІНИ, КАРТКИ, ДОСЯГНЕННЯ, НОВИНИ — міняти тут

const STORAGE_KEY = 'chishka_clicker_save_v4';

const BUILDINGS = [
    { id: 'cursor', name: 'баба коцура шиє чішкі', baseCost: 15, cps: 0.5 },
    { id: 'gym_teacher', name: 'слободянчин клітр', baseCost: 100, cps: 4 },
    { id: 'locker', name: 'швейна машинка в студраді', baseCost: 1100, cps: 28 },
    { id: 'hall', name: 'фабріка чішко в брусторах', baseCost: 12000, cps: 140 },
    { id: 'factory', name: 'єбать яка фарика чішко в брустор', baseCost: 130000, cps: 780 },
    { id: 'bus_kolomyya', name: 'швейна вколєжі шиє чішкі розові', baseCost: 1600000, cps: 4200 },
    { id: 'todoska_table', name: 'чішкі захвачують заводи коломиі', baseCost: 18500000, cps: 24000 },
    { id: 'marble_sole', name: 'Ляшеник признається в любві бриндзачці', baseCost: 220000000, cps: 140000 },
    { id: 'pivzavod_line', name: 'штаб в франківську з чішко', baseCost: 2600000000, cps: 850000 },
    { id: 'chishka_orbit', name: 'чішкі летять в космос', baseCost: 30000000000, cps: 5200000 }
];

const CLICK_UPGRADES = [
    { id: 'sole_1', name: 'раз не підарас', cost: 50, bonus: 1 },
    { id: 'sole_2', name: 'не гоняйте поцани', cost: 350, bonus: 5 },
    { id: 'sole_3', name: 'сука підошва з мрамора італянського', cost: 2500, bonus: 25 },
    { id: 'sole_4', name: 'красовок кащук нахуй', cost: 10000, bonus: 100 },
    { id: 'sole_5', name: 'крокодідо', cost: 45000, bonus: 400 },
    { id: 'sole_6', name: 'сука автобус брустори коломия хуйпізда', cost: 180000, bonus: 1500 },
    { id: 'sole_7', name: 'баба тодоска 17 стіл', cost: 750000, bonus: 6000 },
    { id: 'sole_8', name: 'ахуєть блять це кінеьц', cost: 3000000, bonus: 25000 },
    { id: 'click_9', name: 'тру адам клік, блять клік клік', bonus: 100000, cost: 12000000 },
    { id: 'click_10', name: 'насри на чішку', bonus: 400000, cost: 50000000 },
    { id: 'click_11', name: 'максим не найде вихід', bonus: 1500000, cost: 200000000 },
    { id: 'click_12', name: 'у тебе хрязь', bonus: 6000000, cost: 850000000 },
    { id: 'click_13', name: 'якій їблан сюда дойде', bonus: 25000000, cost: 3500000000 },


];
    

const MAX_ITEMS = [
    { id: 'max_1', name: 'дініс #1', src: 'max1.jpg', cost: 50 },
    { id: 'max_2', name: 'герпінюк #2', src: 'max2.jpg', cost: 150 },
    { id: 'max_3', name: 'хаахахха вода #3', src: 'max3.jpg', cost: 400 },
    { id: 'max_4', name: '): #4', src: 'max4.jpg', cost: 1000 },
    { id: 'max_5', name: '(: #5', src: 'max5.jpg', cost: 2500 }
];

const ACHIEVEMENTS = [
    {
        id: 'pivzavod',
        name: 'сука півзавод алкоголь',
        desc: 'купіті 10 єбєйших заводів чішко',
        rewardClicks: 56969,   // скільки чішок дасть одразу
        multBonus: 1,      // 0.1 = +10% до множника назавжди
        check: (s) => (s.counts['factory'] || 0) >= 10
    },


    {
        id: 'clicks_100',
        name: 'сука докажи шо ти не фраєр',
        desc: 'Зробити 100 кліків по чішці',
        rewardClicks: 100,
        multBonus: 0.05,
        check: (s) => s.totalClicks >= 100
    },
    {
        id: 'clicks_1000',
        name: 'блін чішка хаєаєхаааааа',
        desc: 'Зробити 1 000 кліків по чішці',
        rewardClicks: 600,
        multBonus: 0.1,
        check: (s) => s.totalClicks >= 1000
    },
    {
        id: 'first_shop',
        name: '10 бабіб, сука бабкер',
        desc: 'Купити 10 предметів у магазині',
        rewardClicks: 250,
        multBonus: 0.08,
        check: (s) => Object.values(s.counts).reduce((a, b) => a + b, 0) >= 10
    },
    {
        id: 'maxim_all',
        name: 'фулхаус',
        desc: 'Купити всі 5 карток у вкладці «Максим»',
        rewardClicks: 1500,
        multBonus: 0.25,
        check: (s) => s.boughtMaxim.length >= MAX_ITEMS.length
    },
    {
        id: 'golden_1',
        name: 'СУКА ЗОЛОТА ЧІШКА',
        desc: 'Зловити хоча б 1 золоту чішку',
        rewardClicks: 500,
        multBonus: 0.12,
        check: (s) => s.goldenCaught >= 1
    },
    {
        id: 'score_50k',
        name: 'хахахха я йобнувся',
        desc: 'Накопичити 500 000 000 чішок',
        rewardClicks: 4650000,
        multBonus: 0.2,
        check: (s) => s.score >= 500000000
    },
    {
        id: 'ach_vid_1',
        name: 'відіосьйомка зіпріщіна',
        desc: 'Купити хоччч одно відое',
        rewardClicks: 50000,
        multBonus: 0.05,
        check: (s) => Array.isArray(s?.boughtVideos) && s.boughtVideos.length >= 1
    },
    {
        id: 'ach_vid_all',
        name: 'СКАЖИ ПАЛЬМАААА',
        desc: 'Відкрити всі 5 відеоархівів',
        rewardClicks: 500000,
        multBonus: 0.15,
        check: (s) => Array.isArray(s?.boughtVideos) && s.boughtVideos.length >= 5
    },
    {
        id: 'ach_skin_all',
        name: 'привіт',
        desc: 'Відкрити всі скіни на чешку порно',
        rewardClicks: 500000,
        multBonus: 0.15,
        check: (s) => Array.isArray(s?.boughtSkins) && s.boughtSkins.length >= 5
    },
    {
        id: 'ach_score_100m',
        name: 'ти єбаний олігарх',
        desc: 'Нафармити 100 000 000 чішок',
        rewardClicks: 1000000,
        multBonus: 0.1,
        check: (s) => Number(s?.score || 0) >= 100000000
    },
    {
        id: 'ach_cps_50k',
        name: 'раби работать слобо',
        desc: 'Досягти 50 000 автокліків за секунду',
        rewardClicks: 1500000,
        multBonus: 0.15,
        check: () => typeof getCps === 'function' && Number(getCps()) >= 50000
    },
    {
        id: 'ach_clicks_5k',
        name: 'палець стьортий',
        desc: 'Зробити 5 000 кліків по чешці',
        rewardClicks: 250000,
        multBonus: 0.05,
        check: (s) => Number(s?.totalClicks || 0) >= 5000
    },
    {
        id: 'ach_clicks_25k',
        name: 'давай без цеї хуйні',
        desc: 'Зробити 25 000 кліків по чешці',
        rewardClicks: 2000000,
        multBonus: 0.2,
        check: (s) => Number(s?.totalClicks || 0) >= 25000
    },
    {
        id: 'ach_bought_100',
        name: 'банкрот хуєглот',
        desc: 'Купити 100 предметів у магазині',
        rewardClicks: 750000,
        multBonus: 0.1,
        check: (s) => Object.values(s?.counts || {}).reduce((a, b) => a + Number(b || 0), 0) >= 100
    },
    {
        id: 'ach_golden_25',
        name: 'двадцять пять років тюря сізо',
        desc: 'Зловити 25 золотих чешок',
        rewardClicks: 1200000,
        multBonus: 0.12,
        check: (s) => Number(s?.goldenCaught || 0) >= 25
    },
    {
        id: 'ach_skin_zolota',
        name: 'гучі лольче габан',
        desc: 'Надіти скін «Золота чешка»',
        rewardClicks: 3000000,
        multBonus: 0.25,
        check: (s) => s?.activeChishkaSkin === 'skin_zolota'
    },
];

const NEWS = [
    'Новини: сука максим пропердівся.',
    'Новини: шошо.',
    'Новини: сука цукор нашептав на палець.',
    'Новини: шкібіді об об баба натааля.',
    'Новини: Нуашош.',
    'Новини: Чішкі',
    'Новини: Рукопісі',
    'Новини: Атб',
    'Новини: Максим сре дідові в кашу',
    'Новини: Най би його коні єбали',
    'Новини: Шо не слишу',
    'Новини: Самогубнувся',
    'Новини: Прійот',
    'Новини: Щас не зимка',
    'Новини: Шаурма у кебаба',
    'Новини: Та я йшов їсти та й забув (Іля)',
    'Новини: Привіт, старічок 😎🇺🇦',
    'Новини: Воцаоніма банкай я лущу фасолю з бабою',
    'Новини: З клітора фасольки випадають',
    'Новини: Чішкейк',
    'Новини: Гружити',
    'Новини: Помози',
    'Новини: Тушити кролів пожарніки',
    'Новини: Цукровий діабет',
    'Новини: Чечнячий патруль',
    'Новини: Тротильський парк',
    'Новини: Сахар шепче андрію на палець що хоче покататись',
    'Новини: Пуерну',
    'Новини: у вас хрязь',
    'новини: порнозвездаааа',
];


const WALLPAPERS = [
    { id: 'wp_default', name: 'Базовий', desc: '...', src: '', cost: 0 },

    { id: 'wp_111', name: '#1', desc: 'имгьо', src: 'media/111.jpg', cost: 15000 },
    { id: 'wp_222', name: '#2', desc: 'lazy confesion', src: 'media/222.jpg', cost: 40000 },
    { id: 'wp_333', name: '#3', desc: 'гадон', src: 'media/333.jpg', cost: 95000 },
    { id: 'wp_444', name: '#4', desc: 'вкусняшка', src: 'media/444.jpg', cost: 220000 },
    { id: 'wp_555', name: '#5', desc: 'фотомен', src: 'media/555.jpg', cost: 500000 },
    { id: 'wp_666', name: '#6', desc: ':)', src: 'media/666.jpg', cost: 1200000 },
    { id: 'wp_777', name: '#7', desc: '0_0', src: 'media/777.jpg', cost: 3000000 },
    { id: 'wp_888', name: '#8', desc: 'сукахахах', src: 'media/888.jpg', cost: 7500000 },
    { id: 'wp_999', name: '#9', desc: 'кіслінка', src: 'media/999.jpg', cost: 18000000 },

    { id: 'wp_baba', name: 'Баба', desc: 'тодоска', src: 'media/baba.jpg', cost: 350000 },
    { id: 'wp_strashno', name: 'Страшно', desc: 'скрімір', src: 'media/strashno.jpg', cost: 650000 },
    { id: 'wp_studrada', name: 'Студрада', desc: 'сукахочуредбул', src: 'media/studrada.jpg', cost: 1200000 },
    { id: 'wp_frank', name: 'Франківськ', desc: 'фра', src: 'media/frank.jpg', cost: 2500000 },
    { id: 'wp_kololo', name: 'Коломия', desc: 'коло', src: 'media/kololo.jpg', cost: 5000000 },
    { id: 'wp_plat', name: 'Плат', desc: 'ПЛАААТІНААААА', src: 'media/plat.jpg', cost: 10000000 },
    { id: 'wp_kosmos', name: 'Космос', desc: 'кісмос', src: 'media/kosmos.jpg', cost: 25000000 },
    { id: 'wp_brystoru', name: 'Брустури', desc: 'вибачте', src: 'media/brystoru.jpg', cost: 60000000 },
    { id: 'wp_brystory2', name: 'Брустури 2', desc: 'вибачте2', src: 'media/brystory2.jpg', cost: 150000000 },

    { id: 'wp_dorogo', name: 'Дорого', desc: 'сікрєт файли', src: 'media/dorogo.jpg', cost: 50000000000 },
    { id: 'wp_posl', name: 'Останнє', desc: 'ох', src: 'media/posl.jpg', cost: 250000000000 }
];

const UNLOCKABLE_VIDEOS = [
    { id: 'vid_1', name: 'кадре намбер ван', desc: 'берьоза', src: 'media/vid1.mp4', cost: 500000 },
    { id: 'vid_2', name: 'кадре ту', desc: 'абошкі димяться пожружкі скучача', src: 'media/vid2.mp4', cost: 1500000 },
    { id: 'vid_3', name: 'кадре срі', desc: 'МОРРРІТТТІс', src: 'media/vid3.mp4', cost: 5000000 },
    { id: 'vid_4', name: 'кадре я забув', desc: 'сука в мене без коментів', src: 'media/vid4.mp4', cost: 15000000 },
    { id: 'vid_5', name: 'кадре файв', desc: 'мейбі мейбі мейбі сука блять нахуй', src: 'media/vid5.mp4', cost: 50000000 }
];

const CHISHKA_SKINS = [
    { id: 'skin_default', name: 'Оригінал', src: 'chishka.jpg', cost: 0 },
    { id: 'skin_cherevik', name: 'Черевик', src: 'media/cherevik2.jpg', cost: 2569900 },
    { id: 'skin_stopa', name: 'Стопа', src: 'media/stopa3.jpg', cost: 6666666 },
    { id: 'skin_kalosh', name: 'Калош', src: 'media/kalosh4.jpg', cost: 7777777 },
    { id: 'skin_zolota', name: 'Золота чешка', src: 'media/zolotacheshka5.jpg', cost: 26000000 }
];


const MUSIC_TRACK_COUNT = 7; // потім зміниш на кількість файлів 1.mp3, 2.mp3 ...
const MUSIC_TITLES = [
    // Можеш потім дописати назви, якщо не хочеш "Трек #1"
];

const DEFAULT_PLAYLIST = Array.from({ length: MUSIC_TRACK_COUNT }, (_, i) => ({
    id: `track_${i + 1}`,
    title: MUSIC_TITLES[i] || `Трек #${i + 1}`,
    src: `media/music/${i + 1}.mp3`
}));