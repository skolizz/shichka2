// СТАН ГРИ, ЗБЕРЕЖЕННЯ, ПІДРАХУНКИ

let state = {
    boughtSkins: ['skin_default'],
    activeChishkaSkin: 'skin_default',
    boughtVideos: [],
    score: 0,
    totalClicks: 0,
    clickPower: 1,
    bulk: 1,
    counts: Object.fromEntries(BUILDINGS.map(b => [b.id, 0])),
    boughtUpgrades: [],
    boughtMaxim: [],
    unlockedAchievements: [],
    goldenCaught: 0,
    secretUsed: false,
    soundEnabled: true,
    boughtWallpapers: ['wp_default'],
    activeChishkaWallpaper: 'wp_default',
    activeCenterWallpaper: 'wp_default',
};

function getMultiplier() {
    const bonus = ACHIEVEMENTS.reduce((sum, a) => {
        return sum + (state.unlockedAchievements.includes(a.id) ? a.multBonus : 0);
    }, 0);
    return 1 + bonus;
}

function getBuildingCost(building, owned) {
    return Math.floor(building.baseCost * Math.pow(1.15, owned));
}

function getBulkCost(building, owned, qty) {
    let total = 0;
    for (let i = 0; i < qty; i++) total += getBuildingCost(building, owned + i);
    return total;
}

function getCps() {
    const base = BUILDINGS.reduce((sum, b) => sum + (state.counts[b.id] || 0) * b.cps, 0);
    return base * getMultiplier();
}

function saveGame() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) { }
}

// Лагодить збереження, зіпсовані старим багом з покращеннями (NaN)
function repairState() {
    state.clickPower = 1 + CLICK_UPGRADES
        .filter(u => state.boughtUpgrades.includes(u.id))
        .reduce((sum, u) => sum + u.bonus, 0);
    if (!Number.isFinite(state.score)) state.score = 0;
    if (![1, 10, 100].includes(state.bulk)) state.bulk = 1;
}

function loadGame() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
        const parsed = JSON.parse(raw);
        state = {
            boughtSkins: Array.isArray(parsed.boughtSkins) && parsed.boughtSkins.length
                ? parsed.boughtSkins
                : ['skin_default'],
            activeChishkaSkin: typeof parsed.activeChishkaSkin === 'string'
                ? parsed.activeChishkaSkin
                : 'skin_default',
            boughtVideos: Array.isArray(parsed.boughtVideos) ? parsed.boughtVideos : [],
            ...state,
            ...parsed,
            counts: { ...state.counts, ...(parsed.counts || {}) },
            boughtUpgrades: Array.isArray(parsed.boughtUpgrades) ? parsed.boughtUpgrades : [],
            boughtMaxim: Array.isArray(parsed.boughtMaxim) ? parsed.boughtMaxim : [],
            unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
            boughtWallpapers: Array.isArray(parsed.boughtWallpapers) && parsed.boughtWallpapers.length
                ? parsed.boughtWallpapers
                : ['wp_default'],
            activeChishkaWallpaper: typeof parsed.activeChishkaWallpaper === 'string'
                ? parsed.activeChishkaWallpaper
                : (typeof parsed.activeWallpaper === 'string' ? parsed.activeWallpaper : 'wp_default'),
            activeCenterWallpaper: typeof parsed.activeCenterWallpaper === 'string'
                ? parsed.activeCenterWallpaper
                : 'wp_default',
        };
        repairState();
    } catch (_) { }
}
