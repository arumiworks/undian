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
     * Grid terbaik untuk n kotak di area W×H dengan rasio kotak tertentu.
     * Mencoba semua jumlah kolom dan memilih yang menghasilkan kotak terbesar.
     */
    function bestGrid(n, areaW, areaH, boxAspect, opts) {
        opts = opts || {};
        const gapRatio = opts.gapRatio ?? 0.018;
        const minCols = Math.max(1, opts.minCols || 1);
        const maxCols = Math.max(minCols, Math.min(n, opts.maxCols || n));
        const gap = Math.round(Math.min(areaW, areaH) * gapRatio);
        let best = null;

        // Kotak boleh lebih tinggi dari rasio ideal (sampai minAspect) bila
        // ruang vertikal berlebih, mis. layar portrait atau sedikit pemenang.
        const minAspect = Math.min(boxAspect, opts.minAspect ?? Math.max(1.6, boxAspect * 0.6));

        if (opts.cols && opts.cols > 0) {
            return measure(Math.min(opts.cols, Math.max(1, n)));
        }

        for (let cols = minCols; cols <= maxCols; cols++) {
            const m = measure(cols);
            if (!best || m.boxW * m.boxH > best.boxW * best.boxH + 0.5) best = m;
        }
        return best || measure(1);

        function measure(cols) {
            const rows = Math.ceil(n / cols);
            const cellW = (areaW - gap * (cols - 1)) / cols;
            const cellH = (areaH - gap * (rows - 1)) / rows;
            const boxW = Math.max(1, Math.min(cellW, cellH * boxAspect));
            const boxH = Math.max(1, Math.min(cellH, boxW / minAspect));
            return { cols, rows, gap, boxW: Math.floor(boxW), boxH: Math.floor(boxH) };
        }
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

    global.UndianStage = { Stage, bestGrid };
})(window);
