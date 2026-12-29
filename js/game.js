// ПОКУПКИ, КЛІКИ, КНОПКИ, ТАЙМЕРИ, ЗАПУСК

function buyBuilding(building) {
    const owned = state.counts[building.id] || 0;
    const cost = getBulkCost(building, owned, state.bulk);
    if (state.score < cost) return;
    state.score -= cost;
    state.counts[building.id] = owned + state.bulk;
    playBuySound();
    updateUI();
}

function buyClickUpgrade(upgrade) {
    if (state.boughtUpgrades.includes(upgrade.id) || state.score < upgrade.cost) return;
    state.score -= upgrade.cost;
    state.clickPower += upgrade.bonus;
    state.boughtUpgrades.push(upgrade.id);
    playBuySound();
    updateUI();
}

function buyMaximItem(item) {
    if (state.boughtMaxim.includes(item.id) || state.score < item.cost) return;
    state.score -= item.cost;
    state.boughtMaxim.push(item.id);
    playBuySound();
    updateUI();
}

// Золота чішка: рідкісна поява
let goldenTimeout = null;
let goldenHideTimeout = null;
function scheduleGoldenChishka() {
    clearTimeout(goldenTimeout);
    const delayMs = 35000 + Math.random() * 40000; // 35–75 сек
    goldenTimeout = setTimeout(() => {
        if (!goldenBtn || !clickZone) return;
        const left = 18 + Math.random() * 64;
        const top = 16 + Math.random() * 66;
        goldenBtn.style.left = `${left}%`;
        goldenBtn.style.top = `${top}%`;
        goldenBtn.classList.remove('hidden');

        goldenHideTimeout = setTimeout(() => {
            goldenBtn.classList.add('hidden');
            scheduleGoldenChishka();
        }, 9000);
    }, delayMs);
}

if (goldenBtn) {
    goldenBtn.addEventListener('click', (e) => {
        clearTimeout(goldenHideTimeout);
        goldenBtn.classList.add('hidden');
        const cps = getCps();
        const reward = Math.max(150, Math.round(state.clickPower * getMultiplier() * 25 + cps * 12));
        state.score += reward;
        state.goldenCaught += 1;
        playGoldenSound();
        spawnFloatingText(e.clientX, e.clientY, `✨ +${reward.toLocaleString('uk-UA')}!`);
        if (typeof setTickerText === 'function') {
            setTickerText(`Новини: ЗОЛОТА ЧІШКА! Бонус +${reward.toLocaleString('uk-UA')} кліків.`);
        }
        updateUI();
        scheduleGoldenChishka();
    });
}

if (clickBtn) {
    clickBtn.addEventListener('click', (e) => {
        const gain = Math.max(1, Math.round(state.clickPower * getMultiplier()));
        state.score += gain;
        state.totalClicks += 1;
        playClickSound();
        spawnFloatingText(e.clientX, e.clientY, `+${gain}`);
        updateUI();
    });
}

if (soundBtn) {
    soundBtn.addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        updateSoundBtn();
        saveGame();
    });
}

document.querySelectorAll('.bulk-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        state.bulk = Number(btn.dataset.bulk);
        document.querySelectorAll('.bulk-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        updateUI();
    });
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const pane = document.getElementById(`tab-${btn.dataset.tab}`);
        if (pane) pane.classList.add('active');
    });
});

const saveBtn = document.getElementById('save-btn');
if (saveBtn) {
    saveBtn.addEventListener('click', () => {
        saveGame();
        if (typeof setTickerText === 'function') setTickerText('Новини: прогрес успішно збережено.');
    });
}
// Пасхалка: спрацьовує тільки один раз (до скидання прогресу)
if (versionSecretBtn) {
    versionSecretBtn.addEventListener('click', (e) => {
        if (state.secretUsed) return;
        state.secretUsed = true;

        const bonus = 10000;
        state.score += bonus;
        playBuySound();
        spawnFloatingText(e.clientX, e.clientY, `+${bonus.toLocaleString('uk-UA')}`);
        showToast('Пасхалка активована!', `+${bonus.toLocaleString('uk-UA')} чішок`, '');
        if (typeof setTickerText === 'function') setTickerText('Новини: пасхалка спрацювала (+10 000 чішок).');
        updateUI();
        saveGame();
    });
}

let isResetting = false;
window.addEventListener('pagehide', () => {
    if (!isResetting) saveGame();
});

const resetBtn = document.getElementById('reset-btn');
if (resetBtn) {
    resetBtn.addEventListener('click', () => {
        if (!confirm('Точно скинути весь прогрес?')) return;
        isResetting = true;
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    });
}

// Рахуємо за реальним часом: у фоновій вкладці таймери сповільнюються
let lastIncomeAt = Date.now();
setInterval(() => {
    const now = Date.now();
    const seconds = Math.min(3600, Math.max(0, (now - lastIncomeAt) / 1000));
    lastIncomeAt = now;
    state.score += getCps() * seconds;
    updateUI();
}, 100);

setInterval(() => {
    saveGame();
}, 10000);

let newsIdx = 0;
setInterval(() => {
    if (!Array.isArray(NEWS) || NEWS.length === 0) return;

    const newsIdx = Math.floor(Math.random() * NEWS.length);
    if (typeof setTickerText === 'function') {
        setTickerText(NEWS[newsIdx], true);
    } else if (tickerEl) {
        tickerEl.textContent = NEWS[newsIdx];
    }
}, 7000);


document.querySelectorAll('.wp-target-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        wpTargetMode = btn.dataset.wpTarget === 'center' ? 'center' : 'chishka';
        if (typeof syncWallpapers === 'function') syncWallpapers();
    });
});

function handleWallpaperAction(wp) {
    const owned = state.boughtWallpapers.includes(wp.id);
    if (!owned) {
        if (state.score < wp.cost) return;
        state.score -= wp.cost;
        state.boughtWallpapers.push(wp.id);
        playBuySound();
        showToast('Новий фон відкрито!', wp.name, 'Тепер можна ставити на чішку або меню');
    } else {
        playClickSound();
    }

    if (wpTargetMode === 'center') {
        state.activeCenterWallpaper = wp.id;
    } else {
        state.activeChishkaWallpaper = wp.id;
    }

    saveGame();
    updateUI();
}

(() => {
    const creditsBtn = document.getElementById('vibe-credits-btn');
    const overlay = document.getElementById('cloun-jumpscare');
    const metalAudio = new Audio('media/metal.mp3');
    metalAudio.preload = 'auto';

    let fadeTimer = null;
    let hideTimer = null;

    function triggerClounJumpscare() {
        

        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);

        // Звук одразу з моменту появи
        try {
            metalAudio.currentTime = 0;
            const playPromise = metalAudio.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => { });
            }

            
        } catch (_) { }

        // Різкий спалах на цілий екран
        const currentOverlay = document.getElementById('cloun-jumpscare') || overlay;
        if (!currentOverlay) return;

        currentOverlay.classList.remove('fade-out');
        currentOverlay.classList.add('show-instant');
        void currentOverlay.offsetWidth;

        // Коротка пауза, потім повільне згасання
        fadeTimer = setTimeout(() => {
            currentOverlay.classList.remove('show-instant');
            currentOverlay.classList.add('fade-out');
        }, 140);

        hideTimer = setTimeout(() => {
            currentOverlay.classList.remove('fade-out');
        }, 1960);
    }

    if (creditsBtn) {
        creditsBtn.addEventListener('click', triggerClounJumpscare);
    }
})();

function openVideoShop() {
    const modal = document.getElementById('video-shop-modal');
    if (!modal) return;
    if (typeof renderVideoShop === 'function') renderVideoShop();
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
}

function closeVideoShop() {
    const modal = document.getElementById('video-shop-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
}

function closeVideoPlayer() {
    const mount = document.getElementById('video-player-mount');
    const modal = document.getElementById('video-player-modal');
    if (mount) {
        const videoEl = mount.querySelector('video');
        if (videoEl) {
            videoEl.pause();
            videoEl.removeAttribute('src');
            videoEl.load();
        }
        mount.innerHTML = '';
    }
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
    }
}

function openVideoPlayer(vid) {
    if (!state.boughtVideos.includes(vid.id)) return;
    const modal = document.getElementById('video-player-modal');
    const mount = document.getElementById('video-player-mount');
    const titleEl = document.getElementById('video-player-title');
    if (!modal || !mount) return;

    if (titleEl) titleEl.textContent = vid.name;
    mount.innerHTML = '';

    const videoEl = document.createElement('video');
    videoEl.controls = true;
    videoEl.autoplay = true;
    videoEl.playsInline = true;
    videoEl.src = vid.src;
    mount.appendChild(videoEl);

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
}

function buyVideoItem(vid) {
    if (state.boughtVideos.includes(vid.id) || state.score < vid.cost) return;
    state.score -= vid.cost;
    state.boughtVideos.push(vid.id);
    playBuySound();
    showToast('Відео відкрито!', vid.name, 'Тепер можна подивитись у меню');
    saveGame();
    updateUI();
    if (typeof renderVideoShop === 'function') renderVideoShop();
}

document.addEventListener('click', (e) => {
    if (e.target.closest('#open-videos-btn')) {
        openVideoShop();
        return;
    }
    if (e.target.closest('#close-video-modal-btn')) {
        closeVideoShop();
        return;
    }
    if (e.target.closest('#close-video-player-btn')) {
        closeVideoPlayer();
        return;
    }
    if (e.target && e.target.id === 'video-shop-modal') {
        closeVideoShop();
        return;
    }
    if (e.target && e.target.id === 'video-player-modal') {
        closeVideoPlayer();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const playerModal = document.getElementById('video-player-modal');
    if (playerModal && !playerModal.classList.contains('hidden')) {
        closeVideoPlayer();
        return;
    }
    const shopModal = document.getElementById('video-shop-modal');
    if (shopModal && !shopModal.classList.contains('hidden')) {
        closeVideoShop();
    }
});

function getActiveChishkaSkin() {
    if (typeof CHISHKA_SKINS === 'undefined' || !Array.isArray(CHISHKA_SKINS)) {
        return { id: 'skin_default', name: 'Оригінал', src: 'chishka.jpg', cost: 0 };
    }
    const activeId = (typeof state !== 'undefined' && state.activeChishkaSkin) || 'skin_default';
    return CHISHKA_SKINS.find(s => s.id === activeId) || CHISHKA_SKINS[0];
}

function applyChishkaSkin() {
    const skin = getActiveChishkaSkin();
    if (!skin || !skin.src) return;

    const img = document.querySelector('#chishka-btn img, #chishka-img, .chishka-img, .click-target img');
    if (img) {
        if (img.getAttribute('src') !== skin.src) img.src = skin.src;
    }
}

function equipChishkaSkin(skinId) {
    if (!Array.isArray(state.boughtSkins)) state.boughtSkins = ['skin_default'];
    if (!state.boughtSkins.includes(skinId)) return;
    state.activeChishkaSkin = skinId;
    applyChishkaSkin();
    saveGame();
    updateUI();
    if (typeof renderSkinsTab === 'function') renderSkinsTab();
}

function buyChishkaSkin(skin) {
    if (!skin) return;
    if (!Array.isArray(state.boughtSkins)) state.boughtSkins = ['skin_default'];
    if (state.boughtSkins.includes(skin.id) || state.score < skin.cost) return;

    state.score -= skin.cost;
    state.boughtSkins.push(skin.id);
    state.activeChishkaSkin = skin.id;
    if (typeof playBuySound === 'function') playBuySound();
    if (typeof showToast === 'function') showToast('Новий скін!', skin.name, 'Надіто на чешку');
    applyChishkaSkin();
    saveGame();
    updateUI();
    if (typeof renderSkinsTab === 'function') renderSkinsTab();
}

let musicPlaylist = (typeof DEFAULT_PLAYLIST !== 'undefined' && Array.isArray(DEFAULT_PLAYLIST))
    ? [...DEFAULT_PLAYLIST]
    : [];
let currentTrackIndex = -1;
let musicShuffle = false;

function renderMusicPlaylist() {
    const listEl = document.getElementById('music-playlist-list');
    const titleEl = document.getElementById('music-current-title');
    const shuffleBtn = document.getElementById('music-shuffle-btn');
    const playBtn = document.getElementById('music-play-btn');
    const audio = document.getElementById('bg-music-audio');

    if (shuffleBtn) {
        shuffleBtn.textContent = musicShuffle ? '🔀 Рандом: ON' : '🔀 Рандом: OFF';
        shuffleBtn.classList.toggle('active', musicShuffle);
    }
    if (playBtn && audio) {
        playBtn.textContent = audio.paused ? '▶️' : '⏸';
    }
    if (titleEl) {
        titleEl.textContent = currentTrackIndex >= 0 && musicPlaylist[currentTrackIndex]
            ? musicPlaylist[currentTrackIndex].title
            : 'Трек не вибрано';
    }
    if (!listEl) return;

    listEl.innerHTML = '';
    if (!musicPlaylist.length) {
        listEl.innerHTML = '<div class="shop-cost">Треки ще не додані в media/music/</div>';
        return;
    }

    musicPlaylist.forEach((track, idx) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `music-track-item ${idx === currentTrackIndex ? 'active' : ''}`;
        item.textContent = `${idx + 1}. ${track.title}`;
        item.addEventListener('click', () => playMusicTrack(idx));
        listEl.appendChild(item);
    });
}

function playMusicTrack(index) {
    const audio = document.getElementById('bg-music-audio');
    if (!audio || !musicPlaylist.length) return;
    currentTrackIndex = (index + musicPlaylist.length) % musicPlaylist.length;
    audio.src = musicPlaylist[currentTrackIndex].src;
    audio.play().catch(() => { });
    renderMusicPlaylist();
}

function nextMusicTrack() {
    if (!musicPlaylist.length) return;
    if (musicShuffle && musicPlaylist.length > 1) {
        let nextIdx = currentTrackIndex;
        while (nextIdx === currentTrackIndex) {
            nextIdx = Math.floor(Math.random() * musicPlaylist.length);
        }
        playMusicTrack(nextIdx);
    } else {
        playMusicTrack(currentTrackIndex + 1);
    }
}

function prevMusicTrack() {
    if (!musicPlaylist.length) return;
    playMusicTrack(currentTrackIndex - 1);
}

function toggleMusicPlay() {
    const audio = document.getElementById('bg-music-audio');
    if (!audio || !musicPlaylist.length) return;
    if (currentTrackIndex === -1) {
        nextMusicTrack();
        return;
    }
    if (audio.paused) audio.play().catch(() => { });
    else audio.pause();
    renderMusicPlaylist();
}

function openMusicModal() {
    const modal = document.getElementById('music-modal');
    if (!modal) return;
    renderMusicPlaylist();
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
}

function closeMusicModal() {
    const modal = document.getElementById('music-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
}

document.addEventListener('click', (e) => {
    if (e.target.closest('#open-music-btn')) { openMusicModal(); return; }
    if (e.target.closest('#close-music-modal-btn')) { closeMusicModal(); return; }
    if (e.target && e.target.id === 'music-modal') { closeMusicModal(); return; }
    if (e.target.closest('#music-play-btn')) { toggleMusicPlay(); return; }
    if (e.target.closest('#music-next-btn')) { nextMusicTrack(); return; }
    if (e.target.closest('#music-prev-btn')) { prevMusicTrack(); return; }
    if (e.target.closest('#music-shuffle-btn')) {
        musicShuffle = !musicShuffle;
        renderMusicPlaylist();
    }
});

document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'music-volume-slider') {
        const audio = document.getElementById('bg-music-audio');
        if (audio) audio.volume = Number(e.target.value);
    }
});

const bgAudioInit = document.getElementById('bg-music-audio');
if (bgAudioInit) {
    bgAudioInit.volume = 0.4;
    bgAudioInit.addEventListener('ended', nextMusicTrack);
}
// Тестова точка: +100 млн чішок
const testDot = document.createElement('div');
testDot.style.cssText = 'position:fixed;right:2px;bottom:2px;width:8px;height:8px;border-radius:50%;background:#888;opacity:.25;z-index:9999';
testDot.addEventListener('click', () => {
    state.score += 100000000;
    updateUI();
    saveGame();
});
document.body.appendChild(testDot);



loadGame();
buildShopOnce();
buildClickUpgradesOnce();
buildMaximOnce();
if (typeof buildWallpapersOnce === 'function') buildWallpapersOnce();
renderAchievements();
updateUI();
scheduleGoldenChishka();
applyChishkaSkin();
