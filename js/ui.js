// ВСЕ, ЩО МАЛЮЄТЬСЯ НА ЕКРАНІ

const scoreEl = document.getElementById('score');
const cpsEl = document.getElementById('cps');
const multEl = document.getElementById('multiplier');
const clickBtn = document.getElementById('click-btn');
const goldenBtn = document.getElementById('golden-chishka');
const clickZone = document.querySelector('.click-zone');
const soundBtn = document.getElementById('sound-btn');
const shopListEl = document.getElementById('shop-list');
const clickUpgradesEl = document.getElementById('click-upgrades');
const maximGridEl = document.getElementById('maxim-grid');
const achievementsListEl = document.getElementById('achievements-list');
const achProgressEl = document.getElementById('ach-progress');
const poopLayerEl = document.getElementById('poop-layer');
const poopCountEl = document.getElementById('poop-count');
const toastContainer = document.getElementById('toast-container');
const tickerEl = document.getElementById('ticker');

let tickerFadeOutTimer = null;
let tickerFadeInTimer = null;

function setTickerText(text, smooth = true) {
    if (!tickerEl) return;

    if (!smooth || tickerEl.textContent.trim() === text.trim()) {
        clearTimeout(tickerFadeOutTimer);
        clearTimeout(tickerFadeInTimer);
        tickerEl.classList.remove('news-hidden', 'news-prep');
        tickerEl.textContent = text;
        return;
    }

    clearTimeout(tickerFadeOutTimer);
    clearTimeout(tickerFadeInTimer);

    // Плавно ховаємо поточну новину
    tickerEl.classList.remove('news-prep');
    tickerEl.classList.add('news-hidden');

    tickerFadeOutTimer = setTimeout(() => {
        tickerEl.textContent = text;

        // Ставимо трохи нижче без анімації
        tickerEl.classList.remove('news-hidden');
        tickerEl.classList.add('news-prep');
        void tickerEl.offsetWidth;

        // Плавно випливає на місце
        tickerFadeInTimer = setTimeout(() => {
            tickerEl.classList.remove('news-prep');
        }, 20);
    }, 280);
}

if (poopLayerEl) poopLayerEl.classList.add('poop-orbit');

const versionSecretBtn = document.getElementById('version-secret');

function spawnFloatingText(x, y, text) {
    const el = document.createElement('div');
    el.className = 'floating-text';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 750);
}

function showToast(title, name, details) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'ach-toast';
    toast.innerHTML = `
        <div class="ach-toast-title">${title}</div>
        <div class="ach-toast-name">${name}</div>
        <div class="ach-toast-reward">${details}</div>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
}

function showAchievementToast(ach) {
    showToast(
        'Досягнення відкрито!',
        ach.name,
        `+${ach.rewardClicks} кліків · +${Math.round(ach.multBonus * 100)}% множник`
    );
}

function checkAchievements() {
    let unlockedAny = false;
    ACHIEVEMENTS.forEach(ach => {
        if (state.unlockedAchievements.includes(ach.id)) return;
        if (ach.check(state)) {
            state.unlockedAchievements.push(ach.id);
            state.score += ach.rewardClicks;
            unlockedAny = true;
            showAchievementToast(ach);
            playAchievementSound();
        }
    });
    if (unlockedAny) renderAchievements();
}

let lastRenderedPoopCount = -1;
function renderPoops() {
    if (!poopLayerEl) return;
    const count = state.boughtMaxim.length;
    if (poopCountEl) poopCountEl.textContent = count.toLocaleString('uk-UA');
    if (count === lastRenderedPoopCount) return;
    lastRenderedPoopCount = count;

    poopLayerEl.innerHTML = '';
    if (count === 0) return;

    const spinner = document.createElement('div');
    spinner.className = 'poop-spinner';
    const radius = 145;
    for (let i = 0; i < count; i++) {
        const angle = (2 * Math.PI * i) / count;
        const el = document.createElement('span');
        el.className = 'poop-item';
        el.textContent = '💩';
        el.style.left = `${Math.cos(angle) * radius}px`;
        el.style.top = `${Math.sin(angle) * radius}px`;
        spinner.appendChild(el);
    }
    poopLayerEl.appendChild(spinner);
}

function buildShopOnce() {
    if (!shopListEl) return;
    shopListEl.innerHTML = '';
    BUILDINGS.forEach(b => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shop-item';
        btn.dataset.buildingId = b.id;
        btn.innerHTML = `
            <div class="shop-meta">
                <span class="shop-name">${b.name}</span>
                <span class="shop-cost">Ціна: <strong>0</strong></span>
                <span class="shop-cps">+<strong>${b.cps}</strong> / сек за шт.</span>
            </div>
            <div class="shop-count">0</div>
        `;
        btn.addEventListener('click', () => buyBuilding(b));
        shopListEl.appendChild(btn);
    });
}

function buildClickUpgradesOnce() {
    if (!clickUpgradesEl) return;
    clickUpgradesEl.innerHTML = '';
    CLICK_UPGRADES.forEach(u => {
        const card = document.createElement('div');
        card.className = 'upgrade-card';
        card.dataset.upgradeId = u.id;
        card.innerHTML = `
            <div>
                <div class="shop-name">${u.name}</div>
                <div class="shop-cost">+<strong>${u.bonus}</strong> до кліку · Ціна: <strong>${u.cost.toLocaleString('uk-UA')}</strong></div>
            </div>
            <button type="button" class="action-btn">Купити</button>
        `;
        card.querySelector('button').addEventListener('click', () => buyClickUpgrade(u));
        clickUpgradesEl.appendChild(card);
    });
}

function buildMaximOnce() {
    if (!maximGridEl) return;
    maximGridEl.innerHTML = '';
    MAX_ITEMS.forEach(item => {
        const card = document.createElement('div');
        card.className = 'maxim-card';
        card.dataset.maximId = item.id;
        card.innerHTML = `
            <img src="${item.src}" alt="${item.name}">
            <div class="maxim-title">${item.name}</div>
            <div class="shop-cost">Ціна: <strong>${item.cost.toLocaleString('uk-UA')}</strong></div>
            <button type="button" class="action-btn maxim-buy-btn">Купити (+1 💩)</button>
        `;
        card.querySelector('button').addEventListener('click', () => buyMaximItem(item));
        maximGridEl.appendChild(card);
    });
}

function renderAchievements() {
    if (!achievementsListEl) return;
    achievementsListEl.innerHTML = '';
    ACHIEVEMENTS.forEach(ach => {
        const unlocked = state.unlockedAchievements.includes(ach.id);
        const card = document.createElement('div');
        card.className = `ach-card ${unlocked ? 'unlocked' : ''}`;
        card.innerHTML = `
            <div>
                <div class="shop-name">${ach.name}</div>
                <div class="shop-cost">${ach.desc}</div>
                <div class="shop-cps">Нагорода: +<strong>${Number(ach.rewardClicks || 0).toLocaleString('uk-UA')}</strong></div>
            </div>
            <div class="ach-badge">${unlocked ? 'Відкрито' : 'Закрито'}</div>
        `;
        achievementsListEl.appendChild(card);
    });
    if (achProgressEl) {
        achProgressEl.textContent = `${state.unlockedAchievements.length} / ${ACHIEVEMENTS.length}`;
    }
}

function setTextIfChanged(el, text) {
    if (el.textContent !== text) el.textContent = text;
}

function syncShop() {
    if (!shopListEl) return;
    shopListEl.querySelectorAll('.shop-item').forEach(btn => {
        const b = BUILDINGS.find(item => item.id === btn.dataset.buildingId);
        if (!b) return;
        const owned = state.counts[b.id] || 0;
        const cost = getBulkCost(b, owned, state.bulk);
        btn.disabled = state.score < cost;
        setTextIfChanged(btn.querySelector('.shop-name'), `${b.name} ${state.bulk > 1 ? `(x${state.bulk})` : ''}`);
        setTextIfChanged(btn.querySelector('.shop-cost strong'), cost.toLocaleString('uk-UA'));
        setTextIfChanged(btn.querySelector('.shop-count'), String(owned));
    });
}

function syncClickUpgrades() {
    if (!clickUpgradesEl) return;
    clickUpgradesEl.querySelectorAll('.upgrade-card').forEach(card => {
        const u = CLICK_UPGRADES.find(item => item.id === card.dataset.upgradeId);
        if (!u) return;
        const bought = state.boughtUpgrades.includes(u.id);
        const btn = card.querySelector('button');
        btn.disabled = bought || state.score < u.cost;
        setTextIfChanged(btn, bought ? 'Куплено' : 'Купити');
    });
}

function syncMaxim() {
    if (!maximGridEl) return;
    maximGridEl.querySelectorAll('.maxim-card').forEach(card => {
        const item = MAX_ITEMS.find(m => m.id === card.dataset.maximId);
        if (!item) return;
        const bought = state.boughtMaxim.includes(item.id);
        const btn = card.querySelector('button');
        btn.disabled = bought || state.score < item.cost;
        setTextIfChanged(btn, bought ? 'Куплено' : 'Купити (+1 💩)');
    });
}

function updateSoundBtn() {
    if (!soundBtn) return;
    soundBtn.textContent = state.soundEnabled ? 'Звук: ON' : 'Звук: OFF';
    soundBtn.classList.toggle('muted', !state.soundEnabled);
}

function updateUI() {
    checkAchievements();

    const cps = getCps();
    const mult = getMultiplier();
    const totalBought = Object.values(state.counts).reduce((a, b) => a + b, 0);

    if (scoreEl) scoreEl.textContent = Math.floor(state.score).toLocaleString('uk-UA');
    if (cpsEl) cpsEl.textContent = cps.toFixed(1);
    if (multEl) multEl.textContent = `x${mult.toFixed(2)}`;

    const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setText('stat-clicks', state.totalClicks.toLocaleString('uk-UA'));
    setText('stat-power', Math.round(state.clickPower * mult).toLocaleString('uk-UA'));
    setText('stat-cps', cps.toFixed(1));
    setText('stat-bought', totalBought.toLocaleString('uk-UA'));
    setText('stat-golden', state.goldenCaught.toLocaleString('uk-UA'));
    setText('stat-ach', `${state.unlockedAchievements.length} / ${ACHIEVEMENTS.length}`);

    document.querySelectorAll('.bulk-btn').forEach(b => {
        b.classList.toggle('active', Number(b.dataset.bulk) === state.bulk);
    });
    syncShop();
    syncClickUpgrades();
    syncMaxim();
    if (window.buildingOrbitSystem) {
        window.buildingOrbitSystem.sync(state.counts);
    }
    if (typeof syncWallpapers === 'function') syncWallpapers();
    if (typeof applyWallpapers === 'function') applyWallpapers();
    renderPoops();
    updateSoundBtn();

    if (typeof renderSkinsTab === 'function') renderSkinsTab();
    if (typeof applyChishkaSkin === 'function') applyChishkaSkin();
    syncVideoButtons();
}
let wpTargetMode = 'chishka';
const wallpaperLayerEl = document.getElementById('wallpaper-layer');
const centerWallpaperLayerEl = document.getElementById('center-wallpaper-layer');
const wallpapersGridEl = document.getElementById('wallpapers-grid');
const wpProgressEl = document.getElementById('wp-progress');

function setLayerWallpaper(el, wpId, activeOpacity = 1) {
    if (!el || typeof WALLPAPERS === 'undefined') return;
    const wp = WALLPAPERS.find(w => w.id === wpId) || WALLPAPERS[0];
    if (!wp || !wp.src) {
        el.style.backgroundImage = '';
        el.style.opacity = '0';
        el.classList.remove('active');
        return;
    }
    el.style.backgroundImage = `url("${wp.src}")`;
    el.style.opacity = String(activeOpacity);
    el.classList.add('active');
}

function applyWallpapers() {
    setLayerWallpaper(wallpaperLayerEl, state.activeChishkaWallpaper, 1);
    setLayerWallpaper(centerWallpaperLayerEl, state.activeCenterWallpaper, 0.62);
}

function buildWallpapersOnce() {
    if (!wallpapersGridEl || typeof WALLPAPERS === 'undefined') return;
    wallpapersGridEl.innerHTML = '';

    WALLPAPERS.forEach(wp => {
        const card = document.createElement('div');
        card.className = 'wp-card';
        card.dataset.wpId = wp.id;

        const thumbHtml = wp.src
            ? `<img src="${wp.src}" alt="" loading="lazy">`
            : `<div style="width:100%;height:100%;background:linear-gradient(135deg,#16090c,#08080b);"></div>`;

        card.innerHTML = `
            <div class="wp-thumb">
                ${thumbHtml}
                <div class="wp-lock-overlay">
                    <span>🔒 ???</span>
                    <small class="muted">Купи, щоб відкрити</small>
                </div>
            </div>
            <div class="maxim-title wp-title"></div>
            <div class="shop-cost wp-desc"></div>
            <div class="shop-cost wp-price"></div>
            <button type="button" class="action-btn wp-btn"></button>
        `;

        card.querySelector('.wp-btn').addEventListener('click', () => handleWallpaperAction(wp));
        wallpapersGridEl.appendChild(card);
    });
}

function syncWallpapers() {
    if (!wallpapersGridEl || typeof WALLPAPERS === 'undefined') return;

    document.querySelectorAll('.wp-target-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.wpTarget === wpTargetMode);
    });

    const targetActiveId = wpTargetMode === 'center'
        ? state.activeCenterWallpaper
        : state.activeChishkaWallpaper;

    WALLPAPERS.forEach(wp => {
        const card = wallpapersGridEl.querySelector(`[data-wp-id="${wp.id}"]`);
        if (!card) return;

        const owned = state.boughtWallpapers.includes(wp.id);
        const isChishka = state.activeChishkaWallpaper === wp.id;
        const isCenter = state.activeCenterWallpaper === wp.id;
        const equippedHere = targetActiveId === wp.id;

        const overlay = card.querySelector('.wp-lock-overlay');
        card.classList.toggle('locked', !owned);
        card.classList.toggle('equipped-chishka', isChishka);
        card.classList.toggle('equipped-center', isCenter);
        if (overlay) overlay.style.display = owned ? 'none' : 'flex';

        setTextIfChanged(card.querySelector('.wp-title'), owned ? wp.name : 'Секретний фон');
        setTextIfChanged(card.querySelector('.wp-desc'), owned ? wp.desc : 'Відкриється після покупки');

        const priceEl = card.querySelector('.wp-price');
        if (owned) {
            const tags = [];
            if (isChishka) tags.push('Чішка');
            if (isCenter) tags.push('Меню');
            setTextIfChanged(priceEl, tags.length ? `Стоїть: ${tags.join(' + ')}` : 'Куплено');
        } else {
            priceEl.innerHTML = `Ціна: <strong>${wp.cost.toLocaleString('uk-UA')}</strong>`;
        }

        const btn = card.querySelector('.wp-btn');
        if (equippedHere) {
            btn.disabled = true;
            setTextIfChanged(btn, wpTargetMode === 'center' ? 'Обрано для меню' : 'Обрано для чішки');
        } else if (owned) {
            btn.disabled = false;
            setTextIfChanged(btn, wpTargetMode === 'center' ? 'Поставити в меню' : 'Поставити за чішку');
        } else {
            btn.disabled = state.score < wp.cost;
            setTextIfChanged(btn, 'Купити та відкрити');
        }
    });

    if (wpProgressEl) {
        wpProgressEl.textContent = `${state.boughtWallpapers.length} / ${WALLPAPERS.length}`;
    }
}
const videoShopModalEl = document.getElementById('video-shop-modal');
const videoShopListEl = document.getElementById('video-shop-list');
const videoPlayerModalEl = document.getElementById('video-player-modal');
const videoPlayerTitleEl = document.getElementById('video-player-title');
const videoPlayerMountEl = document.getElementById('video-player-mount');

function renderVideoShop() {
    const listEl = document.getElementById('video-shop-list');
    if (!listEl) return;

    if (typeof UNLOCKABLE_VIDEOS === 'undefined' || !Array.isArray(UNLOCKABLE_VIDEOS)) {
        listEl.innerHTML = '<div class="shop-cost">Немає масиву UNLOCKABLE_VIDEOS</div>';
        return;
    }

    const bought = (typeof state !== 'undefined' && Array.isArray(state.boughtVideos)) ? state.boughtVideos : [];
    const score = (typeof state !== 'undefined' && typeof state.score === 'number') ? state.score : 0;

    listEl.innerHTML = '';

    UNLOCKABLE_VIDEOS.forEach(vid => {
        const owned = bought.includes(vid.id);
        const card = document.createElement('div');
        card.className = `video-card ${owned ? 'owned' : 'locked'}`;

        const coverHtml = owned
            ? `<div class="video-cover owned-cover">✅ Відкрито</div>`
            : `<div class="video-cover locked-cover">🔒 Приховано до покупки</div>`;

        const actionHtml = owned
            ? `<button type="button" class="action-btn video-watch-btn">Дивитись</button>`
            : `<button type="button" class="action-btn video-buy-btn" data-cost="${vid.cost}" ${score < vid.cost ? 'disabled' : ''}>Купити (${Number(vid.cost).toLocaleString('uk-UA')})</button>`;

        card.innerHTML = `
            ${coverHtml}
            <div class="video-meta">
                <div class="maxim-title">${vid.name}</div>
                <div class="shop-cost">${owned ? vid.desc : 'Вміст приховано'}</div>
            </div>
            ${actionHtml}
        `;

        const btn = card.querySelector('button');
        if (btn) {
            btn.addEventListener('click', () => {
                if (owned) openVideoPlayer(vid);
                else buyVideoItem(vid);
            });
        }

        listEl.appendChild(card);
    });
}



// Кнопки відео стають активними, щойно вистачає чішок
function syncVideoButtons() {
    document.querySelectorAll('.video-buy-btn').forEach(btn => {
        btn.disabled = state.score < Number(btn.dataset.cost);
    });
}

function renderSkinsTab() {
    const grid = document.getElementById('skins-grid');
    if (!grid || typeof CHISHKA_SKINS === 'undefined' || !Array.isArray(CHISHKA_SKINS)) return;

    const bought = (typeof state !== 'undefined' && Array.isArray(state.boughtSkins))
        ? state.boughtSkins
        : ['skin_default'];
    const activeId = (typeof state !== 'undefined' && state.activeChishkaSkin) || 'skin_default';
    const score = (typeof state !== 'undefined' && typeof state.score === 'number') ? state.score : 0;

    // Перемальовуємо тільки коли щось змінилось, інакше кліки по кнопках губляться
    const sig = [activeId, bought.join(), ...CHISHKA_SKINS.map(s => score >= s.cost)].join('|');
    if (grid.dataset.sig === sig) return;
    grid.dataset.sig = sig;

    grid.innerHTML = '';

    CHISHKA_SKINS.forEach(skin => {
        const owned = skin.cost === 0 || bought.includes(skin.id);
        const active = activeId === skin.id;

        const card = document.createElement('div');
        card.className = `skin-card ${active ? 'active' : ''}`;

        const btnText = active
            ? 'Обрано'
            : owned
                ? 'Обрати'
                : `Купити (${Number(skin.cost).toLocaleString('uk-UA')})`;

        card.innerHTML = `
            <img src="${skin.src}" alt="${skin.name}" class="skin-preview">
            <div class="maxim-title">${skin.name}</div>
            <button type="button" class="action-btn" ${!owned && score < skin.cost ? 'disabled' : ''}>${btnText}</button>
        `;

        const btn = card.querySelector('button');
        if (btn && !active) {
            btn.addEventListener('click', () => {
                if (owned) equipChishkaSkin(skin.id);
                else buyChishkaSkin(skin);
            });
        }

        grid.appendChild(card);
    });
}
