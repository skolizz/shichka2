// Окремі орбіти для кожного товару з BUILDINGS + фото з папки media/
const BUILDING_ORBITS = {

    cursor: {
        src: 'media/baba.jpg',
        radiusX: 108,
        radiusY: 86,
        speed: 0.65,
        tiltDeg: -8,
        size: 32,
        maxSprites: 18,
        phase: 0
    },
    gym_teacher: {
        src: 'media/strashno.jpg',
        radiusX: 134,
        radiusY: 96,
        speed: -1.05,
        tiltDeg: -22,
        size: 36,
        maxSprites: 20,
        phase: 0.9
    },
    locker: {
        src: 'media/studrada.jpg',
        radiusX: 158,
        radiusY: 112,
        speed: 0.85,
        tiltDeg: 18,
        size: 34,
        maxSprites: 18,
        phase: 1.8
    },
    hall: {
        src: 'media/brystoru.jpg',
        radiusX: 182,
        radiusY: 108,
        speed: -0.52,
        tiltDeg: -32,
        size: 35,
        maxSprites: 16,
        phase: 2.6
    },
    factory: {
        src: 'media/brystory2.jpg',
        radiusX: 206,
        radiusY: 138,
        speed: 0.38,
        tiltDeg: 14,
        size: 38,
        maxSprites: 14,
        phase: 3.5
    },
    bus_kolomyya: {
        src: 'media/plat.jpg',
        radiusX: 228,
        radiusY: 144,
        speed: -0.34,
        tiltDeg: -14,
        size: 34,
        maxSprites: 14,
        phase: 4.1
    },
    todoska_table: {
        src: 'media/kololo.jpg',
        radiusX: 248,
        radiusY: 158,
        speed: 0.30,
        tiltDeg: 24,
        size: 36,
        maxSprites: 12,
        phase: 4.9
    },
    marble_sole: {
        src: 'media/sur.jpg',
        radiusX: 268,
        radiusY: 170,
        speed: -0.26,
        tiltDeg: -36,
        size: 36,
        maxSprites: 12,
        phase: 5.7
    },
    pivzavod_line: {
        src: 'media/frank.jpg',
        radiusX: 288,
        radiusY: 184,
        speed: 0.22,
        tiltDeg: 10,
        size: 38,
        maxSprites: 10,
        phase: 0.4
    },
    chishka_orbit: {
        src: 'media/kosmos.jpg',
        radiusX: 308,
        radiusY: 196,
        speed: -0.18,
        tiltDeg: -26,
        size: 40,
        maxSprites: 10,
        phase: 1.2
    }


};

class BuildingOrbitSystem {
    constructor(layerId = 'building-orbit-layer') {
        this.layerId = layerId;
        this.layer = document.getElementById(layerId);
        this.sprites = [];
        this.lastSignature = '';
        this.lastTime = performance.now();
        this.elapsed = 0;

        this._tick = this._tick.bind(this);
        requestAnimationFrame(this._tick);
    }

    _ensureLayer() {
        if (this.layer && this.layer.isConnected) return this.layer;
        this.layer = document.getElementById(this.layerId);
        if (!this.layer) {
            const clickZone = document.querySelector('.click-zone');
            if (clickZone) {
                const div = document.createElement('div');
                div.id = this.layerId;
                div.className = 'building-orbit-layer';
                div.setAttribute('aria-hidden', 'true');
                clickZone.prepend(div);
                this.layer = div;
            }
        }
        return this.layer;
    }

    sync(counts) {
        const layer = this._ensureLayer();
        if (!layer || typeof BUILDINGS === 'undefined') return;

        const desired = [];
        BUILDINGS.forEach((b, idx) => {
            const owned = Math.max(0, Number(counts?.[b.id]) || 0);
            if (owned === 0) return;

            const baseCfg = BUILDING_ORBITS[b.id] || {
                src: 'chishka.jpg',
                radiusX: 110 + idx * 20,
                radiusY: 82 + idx * 16,
                speed: (idx % 2 === 0 ? 1 : -1) * (0.5 + idx * 0.12),
                tiltDeg: (idx - 2) * 15,
                size: 22,
                maxSprites: 14,
                phase: idx * 0.7
            };

            const count = Math.min(baseCfg.maxSprites, owned);
            for (let i = 0; i < count; i++) {
                desired.push({ id: b.id, i, count, cfg: baseCfg });
            }
        });

        const sig = desired
            .map(d => `${d.id}:${d.count}`)
            .filter((v, i, arr) => arr.indexOf(v) === i)
            .join('|');

        if (sig === this.lastSignature && layer.childElementCount === desired.length) {
            return;
        }
        this.lastSignature = sig;

        layer.innerHTML = '';
        this.sprites = desired.map(entry => {
            const img = document.createElement('img');
            img.className = 'orbit-sprite';
            img.src = entry.cfg.src;
            img.alt = '';
            img.style.setProperty('--orbit-size', `${entry.cfg.size}px`);
            img.onerror = () => {
                if (img.dataset.fallbackApplied) return;
                img.dataset.fallbackApplied = '1';
                img.src = 'chishka.jpg';
            };
            layer.appendChild(img);

            const angleOffset =
                entry.cfg.phase + (Math.PI * 2 * entry.i) / Math.max(1, entry.count);

            return { img, angleOffset, cfg: entry.cfg };
        });
    }

    _getAnchor() {
        return (
            document.querySelector('#click-btn .chishka-img') ||
            document.getElementById('click-btn')
        );
    }

    _getCenterOffset(layer) {
        const anchor = this._getAnchor();
        if (!anchor) {
            return { x: layer.clientWidth / 2, y: layer.clientHeight / 2 };
        }

        const layerRect = layer.getBoundingClientRect();
        const anchorRect = anchor.getBoundingClientRect();

        return {
            x: (anchorRect.left + anchorRect.width / 2) - layerRect.left,
            y: (anchorRect.top + anchorRect.height / 2) - layerRect.top
        };
    }

    _getViewportScale() {
        const anchor = this._getAnchor();
        if (!anchor) return 1;
        const r = anchor.getBoundingClientRect();
        const base = Math.max(r.width || 240, r.height || 140);
        return Math.max(0.55, Math.min(1.1, base / 240));
    }

    _tick(now) {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.elapsed += dt;

        const layer = this._ensureLayer();
        if (layer && this.sprites.length > 0) {
            const center = this._getCenterOffset(layer);
            const scale = this._getViewportScale();

            for (let i = 0; i < this.sprites.length; i++) {
                const s = this.sprites[i];
                const angle = s.angleOffset + this.elapsed * s.cfg.speed;

                const ex = Math.cos(angle) * s.cfg.radiusX * scale;
                const ey = Math.sin(angle) * s.cfg.radiusY * scale;

                const rad = (s.cfg.tiltDeg * Math.PI) / 180;
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);

                const x = center.x + (ex * cos - ey * sin);
                const y = center.y + (ex * sin + ey * cos);

                const depth = Math.sin(angle);
                const zIndex = depth >= 0 ? 4 : 1;
                const depthScale = 0.86 + (depth + 1) * 0.14;

                s.img.style.zIndex = String(zIndex);
                s.img.style.transform =
                    `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${depthScale.toFixed(2)})`;
            }
        }

        requestAnimationFrame(this._tick);
    }
}

window.buildingOrbitSystem = new BuildingOrbitSystem();