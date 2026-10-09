/*!
 * UndianStage — panggung dengan rasio tetap.
 *
 * Semua elemen layar undian ditata dalam "unit panggung" (mis. 1920×1080
 * untuk 16:9, 3840×1080 untuk 32:9, 1080×1920 untuk 9:16) lalu seluruh
 * panggung diskalakan pas ke jendela browser. Hasilnya identik di layar
 * berapa pun ukurannya selama rasionya sama; bila rasio jendela berbeda
 * (mis. laptop operator 16:10 untuk videotron 3:1) sisa ruang menjadi
 * letterbox hitam.
 */
(function (global) {
    'use strict';

    /**
     * Grid terbaik untuk n kotak di area W×H dengan rasio kotak tertentu
     * (mode ukuran `auto`). Mencoba semua jumlah kolom dan memilih yang
     * menghasilkan kotak terbesar. Semua nilai dalam unit panggung.
     *
     * @param {object} [opts] cols (0 = otomatis), gapX/gapY (bawaan 1,8% sisi pendek area),
     *                        minCols, maxCols, minAspect
     * @returns {{cols:number, rows:number, boxW:number, boxH:number, gapX:number, gapY:number, gap:number, skala:number}}
     */
    function bestGrid(n, areaW, areaH, boxAspect, opts) {
        opts = opts || {};
        n = Math.max(1, n | 0);
        const gapX = Math.max(0, opts.gapX ?? Math.round(Math.min(areaW, areaH) * (opts.gapRatio ?? 0.018)));
        const gapY = Math.max(0, opts.gapY ?? gapX);
        const minCols = Math.max(1, opts.minCols || 1);
        const maxCols = Math.max(minCols, Math.min(n, opts.maxCols || n));
        let best = null;

        // Kotak boleh lebih tinggi dari rasio ideal (sampai minAspect) bila
        // ruang vertikal berlebih, mis. layar portrait atau sedikit pemenang.
        const minAspect = Math.min(boxAspect, opts.minAspect ?? Math.max(1.6, boxAspect * 0.6));

        if (opts.cols && opts.cols > 0) {
            return measure(Math.min(opts.cols, n));
        }

        for (let cols = minCols; cols <= maxCols; cols++) {
            const m = measure(cols);
            if (!best || m.boxW * m.boxH > best.boxW * best.boxH + 0.5) best = m;
        }
        return best || measure(1);

        function measure(cols) {
            const rows = Math.ceil(n / cols);
            const cellW = (areaW - gapX * (cols - 1)) / cols;
            const cellH = (areaH - gapY * (rows - 1)) / rows;
            const boxW = Math.max(1, Math.min(cellW, cellH * boxAspect));
            const boxH = Math.max(1, Math.min(cellH, boxW / minAspect));
            return { cols, rows, gapX, gapY, gap: gapX, boxW: Math.floor(boxW), boxH: Math.floor(boxH), skala: 1 };
        }
    }

    /**
     * Grid dengan ukuran kotak tetap (mode ukuran `manual`, R-11).
     * Kolom = opts.cols atau sebanyak yang muat mendatar; bila grid melebihi
     * area, seluruh grid (kotak & jarak) diperkecil proporsional — `skala` < 1.
     *
     * @param {{boxW:number, boxH:number, gapX:number, gapY:number, cols?:number}} o
     */
    function manualGrid(n, areaW, areaH, o) {
        n = Math.max(1, n | 0);
        const bw = Math.max(1, o.boxW), bh = Math.max(1, o.boxH);
        const gx = Math.max(0, o.gapX || 0), gy = Math.max(0, o.gapY || 0);
        const cols = o.cols > 0
            ? Math.min(o.cols, n)
            : Math.min(n, Math.max(1, Math.floor((areaW + gx) / (bw + gx))));
        const rows = Math.ceil(n / cols);
        const gw = cols * bw + (cols - 1) * gx;
        const gh = rows * bh + (rows - 1) * gy;
        const skala = Math.min(1, areaW / gw, areaH / gh);
        return {
            cols, rows,
            boxW: Math.max(1, Math.floor(bw * skala)),
            boxH: Math.max(1, Math.floor(bh * skala)),
            gapX: gx * skala, gapY: gy * skala, gap: gx * skala,
            skala,
        };
    }

    class Stage {
        /**
         * @param {HTMLElement} viewport elemen penuh layar (letterbox)
         * @param {HTMLElement} stage elemen panggung (ukuran logis)
         * @param {{baseWidth:number, baseHeight:number, safeArea?:number}} spec
         */
        constructor(viewport, stage, spec) {
            this.viewport = viewport;
            this.el = stage;
            this.spec = spec;
            this.scale = 1;
            this.listeners = [];

            stage.style.width = spec.baseWidth + 'px';
            stage.style.height = spec.baseHeight + 'px';
            stage.style.setProperty('--stage-w', spec.baseWidth + 'px');
            stage.style.setProperty('--stage-h', spec.baseHeight + 'px');
            stage.style.setProperty('--safe', (spec.safeArea ?? 4) + '%');
            // Unit relatif panggung: 1su = 1/100 sisi terpendek
            stage.style.setProperty('--su', Math.min(spec.baseWidth, spec.baseHeight) / 100 + 'px');

            this.fit = this.fit.bind(this);
            global.addEventListener('resize', this.fit);
            if (global.ResizeObserver) new ResizeObserver(this.fit).observe(viewport);
            this.fit();
        }

        fit() {
            const vw = this.viewport.clientWidth;
            const vh = this.viewport.clientHeight;
            const s = Math.min(vw / this.spec.baseWidth, vh / this.spec.baseHeight);
            this.scale = s > 0 ? s : 1;
            const left = (vw - this.spec.baseWidth * this.scale) / 2;
            const top = (vh - this.spec.baseHeight * this.scale) / 2;
            this.el.style.transform = `translate(${left}px, ${top}px) scale(${this.scale})`;
            this.listeners.forEach(fn => fn(this.scale));
        }

        onResize(fn) {
            this.listeners.push(fn);
        }

        /** Skala piksel layar sebenarnya per unit panggung (untuk WebGL). */
        get deviceScale() {
            return this.scale * (global.devicePixelRatio || 1);
        }

        /** Area isi (tanpa margin aman) dalam unit panggung. */
        contentBox() {
            const pad = (this.spec.safeArea ?? 4) / 100;
            const px = Math.round(this.spec.baseWidth * pad);
            const py = Math.round(this.spec.baseHeight * pad);
            return { x: px, y: py, width: this.spec.baseWidth - px * 2, height: this.spec.baseHeight - py * 2 };
        }
    }

    global.UndianStage = { Stage, bestGrid, manualGrid };
})(window);
