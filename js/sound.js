// Web Audio API звуки (без зовнішніх файлів)
let audioCtx = null;
function playTone(freq, duration = 0.08, type = 'triangle', gainVal = 0.08) {
    if (!state.soundEnabled) return;
    try {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (_) { }
}

function playClickSound() {
    playTone(210 + Math.random() * 55, 0.05, 'triangle', 0.06);
}

function playBuySound() {
    playTone(520, 0.07, 'sine', 0.08);
    setTimeout(() => playTone(760, 0.1, 'sine', 0.08), 60);
}

function playGoldenSound() {
    [660, 880, 1175].forEach((f, idx) => {
        setTimeout(() => playTone(f, 0.14, 'sine', 0.1), idx * 75);
    });
}

function playAchievementSound() {
    [440, 554, 659, 880].forEach((f, idx) => {
        setTimeout(() => playTone(f, 0.16, 'triangle', 0.09), idx * 80);
    });
}
