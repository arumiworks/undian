/*!
 * UndianScene3D — layar undian 3D berbasis Babylon.js.
 *
 * - Kamera perspektif dikalibrasi sehingga bidang z=0 tepat sebesar
 *   panggung (1 unit dunia = 100 unit panggung). Tata letak kotak dihitung
 *   dalam unit panggung (UndianStage.bestGrid / manualGrid) lalu dipetakan ke
 *   dunia 3D, jadi hasilnya identik di layar mana pun dengan rasio yang sama.
 * - Kotak nama = TransformNode DIAM berisi dua bidang (Batch R, R-08…R-10):
 *     `box`   latar polos/gambar bersudut membulat (satu tekstur dipakai bersama),
 *             tanpa bingkai, kilap, border, rotasi, atau goyang;
 *     `label` teks transparan di depannya: placeholder → atlas nama yang UV-nya
 *             MELOMPAT per baris saat mengacak (nama berganti di tempat) → nama
 *             pemenang dengan efek pada teks saja (punch/shine/fade + glow sesaat).
 * - Efek: latar gambar (cover + penggelap) / gradien (R-20), lampu panggung
 *   dengan kepala lampu terpotong tepi atas + berkas + debu (R-22), partikel
 *   bintang, ledakan partikel saat nama pemenang tampil, kembang api dengan roket
 *   & crossette, confetti 4 sisi 3 gelombang (SolidParticleSystem) (R-23);
 *   jumlah partikel menyesuaikan fps (faktorPartikel, statFps). Efek tambahan
 *   (`animation.particleEffect`): hujan koin emas 3D (SPS + lampu kilap), air mancur
 *   partikel GPU (GPUParticleSystem, cadangan ParticleSystem), cincin cahaya; `mega` = semua.
 * - Nama pemenang dapat terus beranimasi setelah efek tampil (`animation.textLoop`:
 *   denyut / kilau / melayang / pendar) — tickUlang().
 *   Warna dari satu palet bawaan (UndianOpsi.PALET) — tema warna dihapus (R-13).
 *
 * - Kotak kosong (tahap SIAP, R-17): bidang `tanya` kecil berisi "?" (teks
 *   placeholder) di depan kotak yang DIAM — hanya "?" yang berputar pada sumbu Y,
 *   naik-turun & berdenyut pelan dengan fase acak per kotak (satu tekstur dipakai
 *   bersama, hanya transformasi yang berubah per frame → ringan di 3:1/4K).
 *
 * Titik sambung untuk alur layar (R-C) & visual panggung (R-D):
 *   buildCards(n, area, {sembunyi}) → layout · tampilkanKotak(durasi, tunda) ·
 *   sembunyikanKotak() · spinAll(names) ·
 *   reveal(i, winner, {onStop}) · kosongkan(i) · resetCards() · celebrate() ·
 *   buildBackground() (latar/sinar/bintang) · confetti() · fireworksShow() · burst().
 */
(function (global) {
    'use strict';

    const B = global.BABYLON;
    const PX = 100;          // unit panggung per unit dunia
    const CAM_DIST = 20;     // jarak kamera ke bidang kotak (unit dunia)
    const MAX_CANVAS = 4096; // batas resolusi canvas (performa GPU)
    const MAX_LATAR = 4096;  // batas resolusi tekstur gambar latar
    const LATAR_MARGIN = 1.05; // bidang latar sedikit lebih besar dari area terlihat
    const KEPALA_LENSA = 158;  // posisi y pusat lensa di tekstur kepala lampu (256 px)

    const hexToColor3 = hex => B.Color3.FromHexString(normalizeHex(hex));
    const hexToColor4 = (hex, a = 1) => { const c = hexToColor3(hex); return new B.Color4(c.r, c.g, c.b, a); };
    const acak = arr => arr[Math.floor(Math.random() * arr.length)];

    function normalizeHex(hex) {
        hex = String(hex || '#ffffff').trim();
        if (/^#[0-9a-f]{3}$/i.test(hex)) hex = '#' + hex.slice(1).split('').map(c => c + c).join('');
        return /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#ffffff';
    }

    function roundRect(ctx, x, y, w, h, r) {
        r = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    /** Tulis teks satu baris, ukuran font dikecilkan sampai muat. */
    function fitText(ctx, text, cx, cy, maxW, maxH, font, weight) {
        let size = Math.floor(maxH);
        ctx.font = `${weight} ${size}px "${font}", "Inter", system-ui, sans-serif`;
        while (size > 8 && ctx.measureText(text).width > maxW) {
            size = Math.floor(size * 0.92);
            ctx.font = `${weight} ${size}px "${font}", "Inter", system-ui, sans-serif`;
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, cx, cy);
        return size;
    }

    function nextPow2(n) {
        return Math.pow(2, Math.ceil(Math.log2(Math.max(2, n))));
    }

    class Scene3D {
        /**
         * @param {HTMLCanvasElement} canvas
         * @param {UndianStage.Stage} stage
         * @param {object} opsi hasil UndianOpsi.baca()
         */
        constructor(canvas, stage, opsi) {
            if (!B) throw new Error('Babylon.js tidak termuat');
            this.canvas = canvas;
            this.stage = stage;
            this.opsi = opsi;
            this.W = stage.spec.baseWidth;
            this.H = stage.spec.baseHeight;
            this.cards = [];
            this.disposables = [];
            this.atlasMats = [];
            this.layout = null;
            this.time = 0;

            this.engine = new B.Engine(canvas, true, {
                preserveDrawingBuffer: false,
                stencil: true,
                antialias: true,
                powerPreference: 'high-performance',
            }, false);

            this.scene = new B.Scene(this.engine);
            this.scene.skipPointerMovePicking = true;
            this.scene.clearColor = hexToColor4(opsi.palet.bg[2]);

            const cam = new B.FreeCamera('cam', new B.Vector3(0, 0, -CAM_DIST), this.scene);
            cam.setTarget(B.Vector3.Zero());
            cam.fovMode = B.Camera.FOVMODE_VERTICAL_FIXED;
            cam.fov = 2 * Math.atan((this.H / PX / 2) / CAM_DIST);
            cam.minZ = 0.1;
            cam.maxZ = 200;
            this.camera = cam;

            new B.HemisphericLight('hemi', new B.Vector3(0, 1, -1), this.scene).intensity = 0.8;

            // Glow hanya untuk teks pemenang sesaat setelah tampil (label.metadata.glow 0…1);
            // kotak, latar & sinar tidak pernah bercahaya (R-08).
            this.glow = new B.GlowLayer('glow', this.scene, { mainTextureSamples: 2, blurKernelSize: 48 });
            this.glow.intensity = 0.9 * opsi.intensitas;
            this.glow.customEmissiveColorSelector = (mesh, subMesh, material, result) => {
                const k = (mesh.metadata && mesh.metadata.glow) || 0;
                result.set(k, k, k, k);
            };

            this.dibuang = false;
            this.timerEfek = new Set();  // setTimeout efek (dibersihkan di dispose)
            this.tweenEfek = new Set();  // tween roket kembang api
            this.cfBatches = [];         // kumpulan confetti aktif
            this.semburanTerakhir = -Infinity;
            this.tEfek = 0;              // jam efek (detik, dt dibatasi — lihat tickEfek)
            this.statFps = null;
            this.sparkleTex = this.makeSparkleTexture();
            this.buildBackground();

            this.resize = this.resize.bind(this);
            stage.onResize(this.resize);
            this.resize();

            this.scene.onBeforeRenderObservable.add(() => this.tick(this.engine.getDeltaTime() / 1000));
            this.engine.runRenderLoop(() => this.scene.render());
        }

        // ------------------------------------------------------------------
        // Dasar
        // ------------------------------------------------------------------

        resize() {
            const maxScale = Math.min(MAX_CANVAS / this.W, MAX_CANVAS / this.H);
            const scale = Math.max(0.25, Math.min(this.stage.deviceScale, maxScale));
            this.engine.setHardwareScalingLevel(1 / scale);
            this.engine.resize();
            this.pxScale = scale; // piksel nyata per unit panggung
        }

        /** Titik panggung (x,y dari kiri-atas) → koordinat dunia. */
        toWorld(x, y, z = 0) {
            return new B.Vector3((x - this.W / 2) / PX, (this.H / 2 - y) / PX, z);
        }

        /**
         * Material tanpa pencahayaan. Warna = emissiveColor + emissiveTexture,
         * alfa dari opacityTexture. (Di Babylon 9 `disableLighting` saja
         * membuat diffuseTexture gelap, jadi tekstur dipasang sebagai emisif.)
         * - Tekstur berwarna (kotak, teks): emissiveColor hitam.
         * - Tekstur bentuk berwarna hitam + opts.tint: warna dari tint.
         */
        unlitMaterial(name, texture, opts = {}) {
            const m = new B.StandardMaterial(name, this.scene);
            m.disableLighting = true;
            m.diffuseColor = B.Color3.Black();
            m.specularColor = B.Color3.Black();
            m.emissiveColor = opts.tint ? hexToColor3(opts.tint) : B.Color3.Black();
            m.backFaceCulling = opts.backFaceCulling ?? true;
            if (texture) {
                m.emissiveTexture = texture;
                if (!opts.opaque) {
                    texture.hasAlpha = true;
                    m.opacityTexture = texture;
                }
            }
            if (opts.additive) m.alphaMode = B.Engine.ALPHA_ADD;
            this.disposables.push(m);
            return m;
        }

        makeSparkleTexture() {
            const t = new B.DynamicTexture('sparkle', { width: 64, height: 64 }, this.scene, false);
            const c = t.getContext();
            const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
            g.addColorStop(0, 'rgba(255,255,255,1)');
            g.addColorStop(0.25, 'rgba(255,255,255,0.8)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = g;
            c.fillRect(0, 0, 64, 64);
            t.hasAlpha = true;
            t.update();
            return t;
        }

        // ------------------------------------------------------------------
        // Latar: gambar latar / gradien, bintang (R-20)
        // ------------------------------------------------------------------

        /**
         * Titik panggung (x,y dari kiri-atas) untuk objek di kedalaman z: posisi
         * diperbesar sesuai perspektif sehingga TAMPAK tepat di titik panggung itu
         * (toWorld() hanya tepat untuk z = 0).
         */
        toWorldAt(x, y, z) {
            const k = (CAM_DIST + z) / CAM_DIST;
            return new B.Vector3((x - this.W / 2) / PX * k, (this.H / 2 - y) / PX * k, z);
        }

        /** Material efek latar yang tidak ikut dibuang saat kotak dibangun ulang. */
        materialTetap(name, texture, opts) {
            const m = this.unlitMaterial(name, texture, opts);
            this.disposables.pop();
            if (opts && opts.additive) m.disableDepthWrite = true; // tidak memotong bintang/partikel di belakangnya
            return m;
        }

        /** Mesh efek tidak ikut digambar ulang di pass GlowLayer (hemat fillrate; glow hanya untuk teks pemenang). */
        tanpaGlow(mesh) {
            if (this.glow) this.glow.addExcludedMesh(mesh);
        }

        /** Jalankan fn setelah ms selama scene belum dibuang (timer efek dibersihkan di dispose()). */
        nanti(ms, fn) {
            const id = setTimeout(() => {
                this.timerEfek.delete(id);
                if (!this.dibuang) fn();
            }, ms);
            this.timerEfek.add(id);
        }

        buildBackground() {
            const pal = this.opsi.palet;
            const depth = 10;
            const grow = (CAM_DIST + depth) / CAM_DIST * LATAR_MARGIN;
            const w = this.W / PX * grow, h = this.H / PX * grow;

            // Latar (R-20): gambar latar hadiah/acara (dimuat sebelum boot, lihat muatLatar)
            // atau gradien bawaan bila tidak ada / gagal dimuat.
            const bg = B.MeshBuilder.CreatePlane('bg', { width: w, height: h }, this.scene);
            bg.position.z = depth;
            this.bgMat = this.materialTetap('bgMat', null, { opaque: true });
            bg.material = this.bgMat;
            bg.isPickable = false;
            this.tanpaGlow(bg);
            this.gambarLatar(latarCache.img);
            if (!latarCache.img && latarCache.url && latarCache.promise) {
                // Belum selesai dimuat (mis. berkas sangat besar): ganti begitu siap
                latarCache.promise.then(img => { if (img && !this.dibuang) this.gambarLatar(img); });
            }

            this.buildSinar();

            // Partikel bintang/bokeh
            if (this.opsi.bintang) {
                const ps = new B.ParticleSystem('stars', 500, this.scene);
                ps.particleTexture = this.sparkleTex;
                const area = this.W / PX * 1.3;
                ps.emitter = new B.Vector3(0, 0, depth * 0.5);
                ps.minEmitBox = new B.Vector3(-area / 2, -this.H / PX * 0.7, -depth * 0.4);
                ps.maxEmitBox = new B.Vector3(area / 2, this.H / PX * 0.7, depth * 0.4);
                ps.color1 = hexToColor4(pal.bintang[0], 0.9);
                ps.color2 = hexToColor4(pal.bintang[1], 0.7);
                ps.colorDead = new B.Color4(0, 0, 0, 0);
                ps.minSize = 0.03; ps.maxSize = 0.14;
                ps.minLifeTime = 3; ps.maxLifeTime = 7;
                ps.emitRate = 70 * this.opsi.intensitas;
                ps.blendMode = B.ParticleSystem.BLENDMODE_ADD;
                ps.direction1 = new B.Vector3(-0.05, 0.15, 0);
                ps.direction2 = new B.Vector3(0.05, 0.35, 0);
                ps.minEmitPower = 0.2; ps.maxEmitPower = 0.6;
                ps.gravity = B.Vector3.Zero();
                ps.preWarmCycles = 300;
                ps.preWarmStepOffset = 5;
                ps.start();
                this.stars = ps;
            }
        }

        /**
         * Gambar tekstur latar. Dengan gambar: mode cover (dipotong tengah bila rasio
         * sedikit beda) tepat pada area panggung yang terlihat + penggelap
         * opsi.redupLatar (0–80 %, scene.bgDim) agar teks & sinar kontras.
         * Tanpa gambar: gradien bawaan dari palet.
         * @param {HTMLImageElement|null} img
         */
        gambarLatar(img) {
            const pal = this.opsi.palet;
            const ada = !!(img && img.naturalWidth && img.naturalHeight);
            let texW = 1024, texH = Math.max(64, Math.round(1024 * this.H / this.W));
            if (ada) {
                // Resolusi = piksel nyata panggung (maks. ukuran gambar & batas GPU)
                const maks = Math.min(MAX_LATAR, this.engine.getCaps().maxTextureSize || MAX_LATAR);
                const skala = Math.max(1, this.stage.deviceScale || 1);
                const pxGambar = Math.min(img.naturalWidth, img.naturalHeight * this.W / this.H); // lebar gambar yang terlihat (cover)
                texW = Math.round(Math.min(this.W * skala, pxGambar) * LATAR_MARGIN);
                texH = Math.round(texW * this.H / this.W);
                const turun = Math.min(1, maks / Math.max(texW, texH));
                texW = Math.max(256, Math.round(texW * turun));
                texH = Math.max(64, Math.round(texH * turun));
            }

            const lama = this.bgMat.emissiveTexture;
            const tex = new B.DynamicTexture('bgTex', { width: texW, height: texH }, this.scene, false);
            tex.wrapU = tex.wrapV = B.Texture.CLAMP_ADDRESSMODE;
            const c = tex.getContext();

            const lg = c.createLinearGradient(0, 0, texW, texH);
            lg.addColorStop(0, pal.bg[0]);
            lg.addColorStop(0.55, pal.bg[1]);
            lg.addColorStop(1, pal.bg[2]);
            c.fillStyle = lg;
            c.fillRect(0, 0, texW, texH);

            if (ada) {
                // Area yang terlihat = bagian tengah bidang (bidang dibuat LATAR_MARGIN lebih besar)
                const iw = texW / LATAR_MARGIN, ih = texH / LATAR_MARGIN;
                const s = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
                const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
                c.imageSmoothingEnabled = true;
                c.imageSmoothingQuality = 'high';
                c.drawImage(img, (texW - dw) / 2, (texH - dh) / 2, dw, dh);
                const redup = Math.max(0, Math.min(80, Number(this.opsi.redupLatar) || 0)) / 100;
                if (redup > 0) {
                    c.fillStyle = `rgba(0,0,0,${redup})`;
                    c.fillRect(0, 0, texW, texH);
                }
            } else {
                const rg = c.createRadialGradient(texW / 2, texH * 0.15, 0, texW / 2, texH * 0.15, Math.max(texW, texH) * 0.7);
                rg.addColorStop(0, 'rgba(255,240,210,0.16)');
                rg.addColorStop(1, 'rgba(0,0,0,0)');
                c.fillStyle = rg;
                c.fillRect(0, 0, texW, texH);
                const vg = c.createRadialGradient(texW / 2, texH / 2, Math.min(texW, texH) * 0.3, texW / 2, texH / 2, Math.max(texW, texH) * 0.75);
                vg.addColorStop(0, 'rgba(0,0,0,0)');
                vg.addColorStop(1, 'rgba(0,0,0,0.55)');
                c.fillStyle = vg;
                c.fillRect(0, 0, texW, texH);
            }
            tex.update();
            this.bgMat.emissiveTexture = tex;
            this.latarGambar = ada; // untuk diagnosa/uji
            if (lama) lama.dispose();
        }

        // ------------------------------------------------------------------
        // Sinar panggung (R-22): kepala lampu di tepi atas + berkas + debu
        // ------------------------------------------------------------------

        /**
         * Kepala lampu moving-head dilihat dari depan (256×256): rumah gelap,
         * cincin lensa logam, lensa terang. Lensa di (128, KEPALA_LENSA).
         */
        makeKepalaTexture() {
            const S = 256, cx = 128, cy = KEPALA_LENSA;
            const t = new B.DynamicTexture('kepalaLampu', { width: S, height: S }, this.scene, true);
            const c = t.getContext();
            c.clearRect(0, 0, S, S);

            // Rumah lampu: kotak membulat gelap dengan kilap tepi halus
            const rumah = c.createLinearGradient(20, 0, 236, 0);
            rumah.addColorStop(0, '#0b0d11');
            rumah.addColorStop(0.18, '#2a2e36');
            rumah.addColorStop(0.5, '#15181d');
            rumah.addColorStop(0.82, '#2a2e36');
            rumah.addColorStop(1, '#0b0d11');
            c.fillStyle = rumah;
            roundRect(c, 22, 0, 212, 236, 46);
            c.fill();
            c.strokeStyle = 'rgba(255,255,255,0.10)';
            c.lineWidth = 3;
            c.stroke();
            // Kisi ventilasi di bagian atas
            c.fillStyle = 'rgba(0,0,0,0.55)';
            for (let i = 0; i < 6; i++) {
                roundRect(c, 58, 20 + i * 11, 140, 5, 2);
                c.fill();
            }

            // Cincin lensa (bezel logam)
            const bezel = c.createRadialGradient(cx, cy - 18, 10, cx, cy, 82);
            bezel.addColorStop(0, '#5b616c');
            bezel.addColorStop(0.75, '#22262c');
            bezel.addColorStop(1, '#07080a');
            c.fillStyle = bezel;
            c.beginPath(); c.arc(cx, cy, 80, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#050608';
            c.beginPath(); c.arc(cx, cy, 66, 0, Math.PI * 2); c.fill();

            // Lensa: inti putih panas → hangat → tepi
            const lensa = c.createRadialGradient(cx, cy, 0, cx, cy, 62);
            lensa.addColorStop(0, 'rgba(255,255,255,1)');
            lensa.addColorStop(0.35, 'rgba(255,252,240,1)');
            lensa.addColorStop(0.7, 'rgba(255,232,190,0.95)');
            lensa.addColorStop(1, 'rgba(160,130,90,0.9)');
            c.fillStyle = lensa;
            c.beginPath(); c.arc(cx, cy, 62, 0, Math.PI * 2); c.fill();
            // Pantulan kecil di kaca lensa
            c.fillStyle = 'rgba(255,255,255,0.65)';
            c.beginPath(); c.ellipse(cx - 24, cy - 26, 12, 6, -0.6, 0, Math.PI * 2); c.fill();

            t.hasAlpha = true;
            t.update();
            return t;
        }

        /** Lens flare (alfa saja; warna dari tint): pendar bulat + garis anamorfik + bintang tipis. */
        makeFlareTexture() {
            const S = 256, h = S / 2;
            const t = new B.DynamicTexture('flareLampu', { width: S, height: S }, this.scene, false);
            const c = t.getContext();
            c.clearRect(0, 0, S, S);
            const g = c.createRadialGradient(h, h, 0, h, h, h);
            g.addColorStop(0, 'rgba(0,0,0,1)');
            g.addColorStop(0.12, 'rgba(0,0,0,0.75)');
            g.addColorStop(0.4, 'rgba(0,0,0,0.18)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = g;
            c.fillRect(0, 0, S, S);
            // Garis horizontal (anamorfik) + sinar bintang
            const garis = (sudut, panjang, tebal, alfa) => {
                c.save();
                c.translate(h, h);
                c.rotate(sudut);
                const lg = c.createLinearGradient(-panjang, 0, panjang, 0);
                lg.addColorStop(0, 'rgba(0,0,0,0)');
                lg.addColorStop(0.5, `rgba(0,0,0,${alfa})`);
                lg.addColorStop(1, 'rgba(0,0,0,0)');
                c.fillStyle = lg;
                c.beginPath();
                c.ellipse(0, 0, panjang, tebal, 0, 0, Math.PI * 2);
                c.fill();
                c.restore();
            };
            garis(0, h, 4, 0.55);
            garis(0, h * 0.7, 12, 0.35);
            [Math.PI / 2, Math.PI / 4, -Math.PI / 4].forEach(a => garis(a, h * 0.55, 2.5, 0.45));
            t.hasAlpha = true;
            t.update();
            return t;
        }

        /**
         * Berkas cahaya (alfa saja, 128×512): kerucut dari lensa (atas) melebar ke
         * bawah; falloff Gaussian melintang + inti lebih terang + memudar sepanjang
         * berkas. f0 = lebar lensa relatif terhadap lebar ujung berkas.
         */
        makeBerkasTexture(f0) {
            const TW = 128, TH = 512;
            const t = new B.DynamicTexture('berkasLampu', { width: TW, height: TH }, this.scene, false);
            const c = t.getContext();
            const data = c.createImageData(TW, TH);
            for (let y = 0; y < TH; y++) {
                const v = y / (TH - 1);
                const lebar = (f0 + (1 - f0) * v) * 0.5;          // setengah lebar kerucut (0…0,5)
                const sigma = lebar * 0.55;
                const sepanjang = Math.pow(1 - v, 1.35) * (0.45 + 0.55 * Math.min(1, f0 / (lebar * 2)) ** 0.5);
                for (let x = 0; x < TW; x++) {
                    const dx = (x + 0.5) / TW - 0.5;
                    const lembut = Math.exp(-0.5 * (dx / sigma) ** 2);
                    const inti = Math.exp(-0.5 * (dx / (sigma * 0.28)) ** 2);
                    const a = Math.min(1, (lembut * 0.75 + inti * 0.45) * sepanjang);
                    data.data[(y * TW + x) * 4 + 3] = Math.round(a * 255);
                }
            }
            c.putImageData(data, 0, 0);
            t.hasAlpha = true;
            t.update();
            return t;
        }

        /**
         * Lampu panggung: jumlah dari lebar panggung (16:9 → 6, 3:1 → 10, potret → 3),
         * kepala lampu di tepi PALING ATAS (±40 % badannya terpotong), berkas dari
         * lensa di belakang kotak (z > 0), debu halus di dalam berkas.
         */
        buildSinar() {
            this.rays = [];
            this.sinarLaju = 1;
            this.pestaSinarSampai = 0;
            if (!this.opsi.sinar) return;

            const pal = this.opsi.palet;
            const inten = this.opsi.intensitas;
            const n = Math.max(3, Math.min(12, Math.round(this.W / this.H * 3.1 + 0.3)));
            const z = 0.6;                                   // tepat di belakang kotak (z = 0)
            const k = (CAM_DIST + z) / CAM_DIST;
            const kepala = Math.min(this.H * 0.12, this.W / n * 0.5); // unit panggung
            const lensaY = -0.4 * kepala + (KEPALA_LENSA / 256) * kepala; // 40 % kepala di atas tepi
            const panjang = this.H * 1.55;
            const lebarUjung = Math.min(this.H * 0.5, this.W / n * 1.6);
            const f0 = Math.min(0.6, (kepala * 0.48) / lebarUjung);

            const kepalaTex = this.makeKepalaTexture();
            const flareTex = this.makeFlareTexture();
            const berkasTex = this.makeBerkasTexture(f0);
            const kepalaMat = this.materialTetap('kepalaMat', kepalaTex);
            kepalaMat.disableDepthWrite = true;
            const aksen = pal.sinarAksen || [pal.emas];
            this.warnaPesta = (pal.kembangApi || [pal.emas]).map(hexToColor3);

            const W = v => v / PX * k; // unit panggung → dunia di kedalaman z
            for (let i = 0; i < n; i++) {
                const xN = (i + 0.5) / n;
                const x = this.W * xN + (Math.random() - 0.5) * this.W / n * 0.18;
                const warnaHex = i % 3 === 1 ? aksen[Math.floor(i / 3) % aksen.length] : pal.sinar[i % pal.sinar.length];

                const pivot = new B.TransformNode('lampu' + i, this.scene);
                pivot.position = this.toWorldAt(x, lensaY, z);

                const berkas = B.MeshBuilder.CreatePlane('berkas' + i, { width: W(lebarUjung), height: W(panjang) }, this.scene);
                berkas.parent = pivot;
                berkas.position.y = -W(panjang) / 2;
                berkas.position.z = 0.02;
                const mat = this.materialTetap('berkasMat' + i, berkasTex, { tint: warnaHex, additive: true });
                berkas.material = mat;
                berkas.alphaIndex = 10;
                berkas.isPickable = false;
                this.tanpaGlow(berkas);

                const badan = B.MeshBuilder.CreatePlane('kepala' + i, { width: W(kepala), height: W(kepala) }, this.scene);
                badan.parent = pivot;
                badan.position.y = W(kepala) * (KEPALA_LENSA - 128) / 256; // lensa tepat di pivot
                badan.material = kepalaMat;
                badan.alphaIndex = 20;
                badan.isPickable = false;
                this.tanpaGlow(badan);

                const flare = B.MeshBuilder.CreatePlane('flare' + i, { width: W(kepala * 2.6), height: W(kepala * 2.6) }, this.scene);
                flare.position = pivot.position.add(new B.Vector3(0, 0, -0.03));
                const flareMat = this.materialTetap('flareMat' + i, flareTex, { tint: warnaHex, additive: true });
                flare.material = flareMat;
                flare.alphaIndex = 30;
                flare.isPickable = false;
                this.tanpaGlow(flare);

                // Arah dasar condong ke tengah panggung, sapuan tak serempak
                const base = (0.5 - xN) * 0.75 + (Math.random() - 0.5) * 0.12;
                const ray = {
                    i, pivot, berkas, mat, flareMat, base,
                    warna: hexToColor3(warnaHex),
                    alpha: (0.27 + Math.random() * 0.07) * inten,
                    flareAlpha: 0.45 * Math.min(1.2, inten),
                    amp: 0.22 + Math.random() * 0.16,
                    ph: Math.random() * Math.PI * 2,
                    ph2: Math.random() * Math.PI * 2,
                    speed: 0.22 + Math.random() * 0.3,
                    speed2: 0.5 + Math.random() * 0.4,
                    pulse: 0.6 + Math.random() * 0.9,
                    phP: Math.random() * Math.PI * 2,
                    kedip: 0,
                };
                mat.alpha = ray.alpha;
                flareMat.alpha = ray.flareAlpha;
                pivot.rotation.z = base;
                berkas.computeWorldMatrix(true);
                this.rays.push(ray);
            }
            this.debu = this.buildDebu(W(lebarUjung), W(panjang), f0);
        }

        /**
         * Partikel debu/kabut halus yang melayang di dalam berkas: SATU sistem untuk
         * semua lampu (tiap partikel lahir di berkas acak, lalu melayang di tempat).
         */
        buildDebu(lebar, panjang, f0) {
            const inten = this.opsi.intensitas;
            const rays = this.rays;
            const ps = new B.ParticleSystem('debu', Math.round(rays.length * 60), this.scene);
            ps.particleTexture = this.sparkleTex;
            ps.emitter = B.Vector3.Zero();
            ps.updateSpeed = 1 / 60; // satuan = detik (emitPower = dunia/detik)
            ps.startPositionFunction = (wm, pos) => {
                const r = rays[Math.floor(Math.random() * rays.length)];
                const t = Math.pow(Math.random(), 0.8) * 0.8;
                const setengah = (f0 + (1 - f0) * t) * lebar * 0.5 * 0.5;
                const x = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5 * setengah;
                B.Vector3.TransformCoordinatesFromFloatsToRef(x, panjang / 2 - t * panjang, -0.05, r.berkas.getWorldMatrix(), pos);
            };
            ps.startDirectionFunction = (wm, dir) => dir.copyFromFloats((Math.random() - 0.5) * 0.12, (Math.random() - 0.3) * 0.1, 0);
            const c = hexToColor4(this.opsi.palet.sinar[0], 1);
            ps.addColorGradient(0, new B.Color4(c.r, c.g, c.b, 0));
            ps.addColorGradient(0.3, new B.Color4(c.r, c.g, c.b, 0.32));
            ps.addColorGradient(0.7, new B.Color4(c.r, c.g, c.b, 0.26));
            ps.addColorGradient(1, new B.Color4(c.r, c.g, c.b, 0));
            ps.minSize = 0.012; ps.maxSize = 0.04;
            ps.minLifeTime = 2.5; ps.maxLifeTime = 5;
            ps.minEmitPower = 1; ps.maxEmitPower = 1;
            ps.emitRate = 11 * rays.length * inten;
            ps.gravity = B.Vector3.Zero();
            ps.blendMode = B.ParticleSystem.BLENDMODE_ADD;
            ps.preWarmCycles = 240;
            ps.preWarmStepOffset = 1;
            ps.start();
            return ps;
        }

        /**
         * Jam efek (sinar, confetti, statistik fps): dt dibatasi 0,1 s agar jeda panjang
         * (tab di latar, GPU tersendat) tidak melompati seluruh perayaan sekaligus.
         */
        tickEfek(dt) {
            dt = Math.min(dt, 0.1);
            this.tEfek += dt;
            this.tickSinar(dt);
            this.tickConfetti(dt);
            this.catatFps();
        }

        /** Perayaan: sapuan sinar lebih cepat & berganti warna selama `detik`. */
        rayakanSinar(detik = 8) {
            this.pestaSinarSampai = this.tEfek + detik;
        }

        tickSinar(dt) {
            if (!this.rays || !this.rays.length) return;
            const pesta = this.tEfek < this.pestaSinarSampai;
            this.sinarLaju += ((pesta ? 2.6 : 1) - this.sinarLaju) * (1 - Math.exp(-dt * 2));
            const lerp = 1 - Math.exp(-dt * 5);
            const nPesta = this.warnaPesta.length;
            for (const r of this.rays) {
                r.ph += dt * r.speed * this.sinarLaju;
                r.ph2 += dt * r.speed2 * this.sinarLaju;
                r.pivot.rotation.z = r.base + Math.sin(r.ph) * r.amp + Math.sin(r.ph2) * r.amp * 0.25;

                // Denyut halus + sesekali berkedip singkat
                if (r.kedip > 0) r.kedip -= dt;
                else if (Math.random() < dt * 0.04) r.kedip = 0.08 + Math.random() * 0.1;
                const denyut = (0.86 + 0.14 * Math.sin(this.tEfek * r.pulse + r.phP)) * (r.kedip > 0 ? 0.45 : 1);
                r.mat.alpha = r.alpha * denyut * (pesta ? 1.3 : 1);
                r.flareMat.alpha = r.flareAlpha * (0.75 + 0.25 * denyut);

                const target = pesta && nPesta ? this.warnaPesta[(r.i + Math.floor(this.tEfek * 1.5)) % nPesta] : r.warna;
                B.Color3.LerpToRef(r.mat.emissiveColor, target, lerp, r.mat.emissiveColor);
                r.flareMat.emissiveColor.copyFrom(r.mat.emissiveColor);
            }
        }

        // ------------------------------------------------------------------
        // Kotak nama
        // ------------------------------------------------------------------

        /**
         * Hitung tata letak n kotak di area (unit panggung) lalu bangun kotaknya.
         * @param {number} n
         * @param {{x:number,y:number,width:number,height:number}} area
         * @param {{sembunyi?: boolean}} [opts] sembunyi = kotak belum tampil (tahap intro, R-16)
         * @returns {object} layout: cols, rows, boxW, boxH, gapX, gapY, skala (< 1 = diperkecil agar muat)
         */
        buildCards(n, area, opts = {}) {
            this.clearCards();
            n = Math.max(1, n | 0);

            const tl = this.opsi.tataLetak;
            const g = tl.mode !== 'auto' // manual & rasio: ukuran tetap (rasio: tinggi = lebar ÷ rasio, UndianOpsi)
                ? UndianStage.manualGrid(n, area.width, area.height, { boxW: tl.lebar, boxH: tl.tinggi, gapX: tl.jarakX, gapY: tl.jarakY, cols: tl.kolom })
                : UndianStage.bestGrid(n, area.width, area.height, tl.rasioKotak, { cols: tl.kolom, gapX: tl.jarakX, gapY: tl.jarakY });
            const gw = g.cols * g.boxW + (g.cols - 1) * g.gapX;
            const gh = g.rows * g.boxH + (g.rows - 1) * g.gapY;
            const x0 = area.x + (area.width - gw) / 2;
            const y0 = area.y + (area.height - gh) / 2;
            this.layout = Object.assign({ n, area }, g);

            this.cardAspect = g.boxW / g.boxH;
            const texW = Math.min(n > 16 ? 1024 : 2048, nextPow2(g.boxW * this.pxScale));
            const texH = Math.max(32, Math.round(texW / this.cardAspect));
            this.texSize = { w: texW, h: texH, perUnit: texW / g.boxW };

            this.boxTex = this.drawBoxTexture();
            this.disposables.push(this.boxTex);
            this.boxMat = this.unlitMaterial('boxMat', this.boxTex);
            this.loadBoxImage();

            const phTex = this.drawPlaceholder();
            this.disposables.push(phTex);
            this.placeholderMat = this.unlitMaterial('phMat', phTex);
            this.buatTanya();

            for (let i = 0; i < n; i++) {
                const row = Math.floor(i / g.cols);
                const col = i % g.cols;
                const inRow = row === g.rows - 1 ? n - row * g.cols : g.cols;
                const offset = (g.cols - inRow) / 2;
                const cx = x0 + (col + offset) * (g.boxW + g.gapX) + g.boxW / 2;
                const cy = y0 + row * (g.boxH + g.gapY) + g.boxH / 2;
                this.cards.push(this.createCard(i, cx, cy, g.boxW, g.boxH));
            }

            if (opts.sembunyi) this.sembunyikanKotak();
            else this.tampilkanKotak();
            if (!this.obsTanya) this.obsTanya = this.scene.onBeforeRenderObservable.add(() => this.animasiTanya());
            return this.layout;
        }

        createCard(i, cx, cy, bw, bh) {
            const w = bw / PX, h = bh / PX;
            const node = new B.TransformNode('card' + i, this.scene);
            node.position = this.toWorld(cx, cy);

            const box = B.MeshBuilder.CreatePlane('box' + i, { width: w, height: h }, this.scene);
            box.parent = node;
            box.material = this.boxMat;
            box.isPickable = false;

            const label = B.MeshBuilder.CreatePlane('label' + i, { width: w, height: h, updatable: true }, this.scene);
            label.parent = node;
            label.position.z = -0.01; // sedikit di depan latar kotak (kamera di z negatif)
            label.material = this.placeholderMat;
            label.metadata = { glow: 0 };
            label.isPickable = false;
            label.setEnabled(false); // kotak kosong memakai "?" 3D (tanya)

            // "?" 3D (R-17): bidang kecil selebar teks, cukup jauh di depan kotak agar
            // putaran sumbu Y tidak pernah menembus latar kotak; diperkecil sedikit
            // untuk mengimbangi perspektif sehingga ukurannya sama dengan teks kotak.
            const t = this.tanyaUkuran;
            const tanya = B.MeshBuilder.CreatePlane('tanya' + i, {
                width: t.w, height: t.h, sideOrientation: B.Mesh.DOUBLESIDE,
                frontUVs: new B.Vector4(0, 0, 1, 1), backUVs: new B.Vector4(1, 0, 0, 1), // sisi belakang tidak terbalik
            }, this.scene);
            tanya.parent = node;
            tanya.position.z = t.z;
            tanya.material = this.tanyaMat;
            tanya.metadata = { fase: Math.random(), skala: t.skala };
            tanya.scaling.setAll(t.skala);
            tanya.isPickable = false;
            this.glow.addExcludedMesh(tanya); // tanpa pass glow: hemat GPU di layar 3:1/4K

            return {
                index: i, slot: i + 1, node, box, label, tanya, w, h,
                state: 'idle', // idle | spinning | revealed
                swapIn: 0,     // detik sampai nama berikutnya saat mengacak
                row: -1,       // indeks nama atlas yang sedang tampil
            };
        }

        /** Latar kotak: warna polos atau gambar (cover, dipotong tengah) dengan sudut membulat. */
        drawBoxTexture(img) {
            const { w, h, perUnit } = this.texSize;
            const k = this.opsi.kotak;
            const t = this.boxTex || new B.DynamicTexture('boxTex', { width: w, height: h }, this.scene, true);
            const c = t.getContext();
            c.clearRect(0, 0, w, h);
            c.save();
            roundRect(c, 0, 0, w, h, k.radius * perUnit);
            c.clip();
            c.fillStyle = k.warna;
            c.fillRect(0, 0, w, h);
            if (img && img.naturalWidth) {
                const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
                const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
                c.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
            }
            c.restore();
            t.hasAlpha = true;
            t.update();
            return t;
        }

        /** Muat gambar latar kotak (berkas lokal) lalu gambar ulang tekstur; gagal → tetap polos. */
        loadBoxImage() {
            const url = this.opsi.kotak.gambarUrl;
            if (!url) return;
            const tex = this.boxTex;
            const img = new Image();
            img.onload = () => { if (this.boxTex === tex) this.drawBoxTexture(img); };
            img.onerror = () => console.warn('Gambar kotak tidak dapat dimuat:', url);
            img.src = url;
        }

        /** Teks satu baris di tengah, hampir selebar kotak (tanpa nomor & teks kedua, R-07). */
        drawLabelText(ctx, text, w, h, color, alpha = 1) {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            // Tinggi huruf dibatasi juga oleh lebar: kotak tinggi (portrait/sedikit pemenang) tidak membuat nama raksasa
            fitText(ctx, String(text), w / 2, h / 2, w * 0.88, Math.min(h * 0.44, w * 0.13), this.opsi.fontNama, 800);
            ctx.globalAlpha = 1;
        }

        drawPlaceholder() {
            const { w, h } = this.texSize;
            const t = new B.DynamicTexture('ph', { width: w, height: h }, this.scene, true);
            const c = t.getContext();
            c.clearRect(0, 0, w, h);
            this.drawLabelText(c, this.opsi.placeholder || '?', w, h, this.opsi.kotak.warnaTeks, 0.35);
            t.hasAlpha = true;
            t.update();
            return t;
        }

        /**
         * Tekstur & material "?" 3D (R-17), dipakai bersama semua kotak. Ukuran huruf
         * sama dengan teks kotak (drawLabelText); lebar bidang = lebar teks + sedikit ruang.
         */
        buatTanya() {
            const { h: th, perUnit } = this.texSize;
            const teks = String(this.opsi.placeholder || '?');
            const font = this.opsi.fontNama;
            const ukuran = Math.floor(Math.min(th * 0.44, this.texSize.w * 0.13));
            const ukur = document.createElement('canvas').getContext('2d');
            ukur.font = `800 ${ukuran}px "${font}", "Inter", system-ui, sans-serif`;
            const tw = Math.min(this.texSize.w, Math.ceil(ukur.measureText(teks).width + ukuran * 0.6)) || th;

            const tex = new B.DynamicTexture('tanya', { width: tw, height: th }, this.scene, true);
            const c = tex.getContext();
            c.clearRect(0, 0, tw, th);
            c.globalAlpha = 0.55;
            c.fillStyle = this.opsi.kotak.warnaTeks;
            fitText(c, teks, tw / 2, th / 2, tw * 0.98, ukuran, font, 800);
            c.globalAlpha = 1;
            tex.hasAlpha = true;
            tex.update();
            this.disposables.push(tex);
            this.tanyaMat = this.unlitMaterial('tanyaMat', tex);

            const w = tw / perUnit / PX, h = th / perUnit / PX;
            const z = -(w / 2 + 0.03);
            this.tanyaUkuran = { w, h, z, skala: (CAM_DIST + z) / CAM_DIST };
        }

        /**
         * Animasi "?" (dipanggil tiap frame): putaran penuh sumbu Y tiap ±4 s
         * (ease in-out) + ayunan kecil, naik-turun & denyut skala halus. Tanpa glow
         * (dikecualikan dari GlowLayer) agar tidak menambah pass render.
         * Hanya transformasi bidang `tanya` — kotaknya tetap diam (R-08).
         */
        animasiTanya() {
            const t = performance.now() / 1000;
            for (const card of this.cards) {
                const m = card.tanya;
                if (!m || !m.isEnabled()) continue;
                const md = m.metadata;
                const p = (t / 4 + md.fase) % 1;
                const putar = p < 0.3 ? (1 - Math.cos(Math.PI * p / 0.3)) * Math.PI : 0; // 0 → 2π
                const gelombang = Math.sin((t + md.fase * 7) * 1.6);
                m.rotation.y = putar + Math.sin((t + md.fase * 5) * 1.3) * 0.22;
                m.position.y = gelombang * card.h * 0.035;
                m.scaling.setAll(md.skala * (1 + Math.sin((t + md.fase * 3) * 2.4) * 0.05));
            }
        }

        /**
         * Gambar nama pemenang ke tekstur. shine (0…1) = posisi sapuan cahaya
         * yang hanya mengenai piksel teks (source-atop); null = tanpa sapuan.
         */
        drawWinnerText(t, text, shine = null) {
            const { w, h } = this.texSize;
            const c = t.getContext();
            c.clearRect(0, 0, w, h);
            this.drawLabelText(c, text, w, h, this.opsi.kotak.warnaPemenang);
            if (shine !== null) {
                const x = -w * 0.3 + shine * w * 1.6;
                const g = c.createLinearGradient(x - w * 0.12, 0, x + w * 0.12, h);
                g.addColorStop(0, 'rgba(255,255,255,0)');
                g.addColorStop(0.5, 'rgba(255,255,255,0.9)');
                g.addColorStop(1, 'rgba(255,255,255,0)');
                c.save();
                c.globalCompositeOperation = 'source-atop';
                c.fillStyle = g;
                c.fillRect(0, 0, w, h);
                c.restore();
            }
            t.update();
        }

        /** Atlas nama acak (teks saja, latar transparan) untuk fase mengacak. */
        buildReelAtlases(names) {
            this.atlasMats.forEach(m => { m.emissiveTexture && m.emissiveTexture.dispose(); m.dispose(); });
            this.atlasMats = [];
            if (!names || !names.length) names = ['???'];

            const w = Math.min(1024, this.texSize.w);
            const rowH = Math.max(16, Math.round(w / this.cardAspect));
            const rows = Math.max(4, Math.min(16, Math.floor(4096 / rowH)));
            const atlasCount = Math.min(4, Math.max(1, Math.ceil(names.length / rows)));

            for (let a = 0; a < atlasCount; a++) {
                const t = new B.DynamicTexture('atlas' + a, { width: w, height: rowH * rows }, this.scene, true);
                const c = t.getContext();
                c.clearRect(0, 0, w, rowH * rows);
                for (let r = 0; r < rows; r++) {
                    c.save();
                    c.translate(0, r * rowH);
                    this.drawLabelText(c, names[(a * rows + r) % names.length], w, rowH, this.opsi.kotak.warnaTeks);
                    c.restore();
                }
                t.hasAlpha = true;
                t.update();
                const m = this.unlitMaterial('atlasMat' + a, t);
                this.disposables.pop(); // dibuang lewat atlasMats
                m.alpha = 0.9;          // sedikit transparan = terasa "mengacak"
                this.atlasMats.push(m);
            }
            this.reelRows = rows;
        }

        /** UV label: baris `row` dari atlas berisi `rows` baris, atau seluruh tekstur (row < 0). */
        setLabelUV(card, row, rows) {
            let top = 1, bottom = 0;
            if (row >= 0) {
                top = 1 - row / rows;
                bottom = top - 1 / rows;
            }
            // Urutan verteks CreatePlane: kiri-bawah, kanan-bawah, kanan-atas, kiri-atas
            card.label.updateVerticesData(B.VertexBuffer.UVKind, [0, bottom, 1, bottom, 1, top, 0, top]);
        }

        /** Ganti nama di kotak yang sedang mengacak — melompat, bukan bergulir (R-09). */
        lompatNama(card) {
            const mats = this.atlasMats;
            if (!mats.length) return;
            const total = mats.length * this.reelRows;
            let idx = Math.floor(Math.random() * total);
            if (total > 1 && idx === card.row) idx = (idx + 1) % total;
            card.row = idx;
            const mat = mats[Math.floor(idx / this.reelRows)];
            if (card.label.material !== mat) card.label.material = mat;
            this.setLabelUV(card, idx % this.reelRows, this.reelRows);
        }

        /** Kotak muncul dengan fade (tanpa rotasi/gerak, R-08); `tunda` detik sebelum mulai. */
        tampilkanKotak(durasi = 0.5, tunda = 0) {
            const gsap = global.gsap;
            const mats = [this.boxMat, this.placeholderMat, this.tanyaMat];
            if (gsap) gsap.killTweensOf(mats);
            if (!gsap || durasi <= 0) { mats.forEach(m => { m.alpha = 1; }); return; }
            gsap.fromTo(mats, { alpha: 0 }, { alpha: 1, duration: durasi, delay: tunda, ease: 'power1.out' });
        }

        /** Kotak (latar + "?") disembunyikan, mis. tahap intro (R-16). */
        sembunyikanKotak() {
            const mats = [this.boxMat, this.placeholderMat, this.tanyaMat];
            if (global.gsap) global.gsap.killTweensOf(mats);
            mats.forEach(m => { m.alpha = 0; });
        }

        // ------------------------------------------------------------------
        // Alur: acak → buka
        // ------------------------------------------------------------------

        /** Semua kotak yang belum terbuka mulai mengacak nama (kotak tetap diam). */
        spinAll(names) {
            this.buildReelAtlases(names);
            this.cards.forEach(card => {
                if (card.state === 'revealed') return;
                card.state = 'spinning';
                card.swapIn = Math.random() * 0.08; // tidak serempak
                card.tanya.setEnabled(false);
                card.label.setEnabled(true);
                this.lompatNama(card);
            });
        }

        /**
         * Buka satu kotak. Pada frame yang sama: pergantian nama berhenti, label
         * diganti nama pemenang, dan opts.onStop() dipanggil (mis. hentikan suara
         * putaran, R-14). Efek hanya pada teks (R-10), tanpa flip.
         * @returns {Promise<void>} selesai setelah efek teks
         */
        reveal(index, winner, opts = {}) {
            const card = this.cards[index];
            if (!card || card.state === 'revealed') return Promise.resolve();

            const { w, h } = this.texSize;
            const tex = new B.DynamicTexture('win' + index, { width: w, height: h }, this.scene, true);
            tex.hasAlpha = true;
            const text = String(winner.display || winner.nama || '');
            this.drawWinnerText(tex, text);
            this.disposables.push(tex);
            const mat = this.unlitMaterial('winMat' + index, tex);

            card.state = 'revealed';
            card.tanya.setEnabled(false);
            card.label.setEnabled(true);
            card.label.material = mat;
            card.menang = { tex, text, fase: Math.random() * Math.PI * 2, ulang: false, kilauBerikut: 0 };
            this.setLabelUV(card, -1);
            if (opts.onStop) opts.onStop();

            this.burst(card);
            return this.efekTeks(card, mat, tex, text).then(() => this.mulaiUlang(card));
        }

        // --- Animasi nama pemenang berulang (animation.textLoop) ---------------

        /** Setelah efek teks selesai: nama terus beranimasi sesuai opsi.efekUlang (none = diam). */
        mulaiUlang(card) {
            if (!card.menang || card.state !== 'revealed' || this.opsi.efekUlang === 'none') return;
            card.menang.ulang = true;
            card.menang.mulai = this.time;
            card.menang.kilauBerikut = this.time + 0.4 + (card.index % 8) * 0.18; // kilau bergiliran antar kotak
        }

        /**
         * Dipanggil tiap frame: denyut (skala), melayang (naik-turun), pendar (glow bernapas),
         * kilau (sapuan cahaya tiap ±2,8 s, tekstur digambar ulang hanya selama sapuan).
         * Hanya transformasi/glow label — kotak tetap diam (R-08).
         */
        tickUlang(dt) {
            const jenis = this.opsi.efekUlang;
            if (jenis === 'none') return;
            const t = this.time;
            for (const card of this.cards) {
                const m = card.menang;
                if (!m || !m.ulang || card.state !== 'revealed') continue;
                const label = card.label;
                const masuk = Math.min(1, (t - m.mulai) / 0.6); // mulai halus dari posisi diam
                if (jenis === 'denyut') {
                    label.scaling.setAll(1 + Math.sin(t * 3.2 + m.fase) * 0.065 * masuk);
                } else if (jenis === 'melayang') {
                    label.position.y = Math.sin(t * 2 + m.fase) * card.h * 0.07 * masuk;
                    label.rotation.z = Math.sin(t * 1.3 + m.fase) * 0.025 * masuk;
                } else if (jenis === 'pendar') {
                    label.metadata.glow = (0.3 + 0.3 * Math.sin(t * 2.4 + m.fase)) * masuk;
                } else if (jenis === 'kilau') {
                    if (m.sapu === undefined && t >= m.kilauBerikut) m.sapu = 0;
                    if (m.sapu !== undefined) {
                        m.sapu += dt / 0.8;
                        label.metadata.glow = Math.sin(Math.min(1, m.sapu) * Math.PI) * 0.45;
                        if (m.sapu >= 1) {
                            this.drawWinnerText(m.tex, m.text);
                            m.sapu = undefined;
                            m.kilauBerikut = t + 2.4 + Math.random() * 0.8;
                        } else {
                            this.drawWinnerText(m.tex, m.text, m.sapu);
                        }
                    }
                }
            }
        }

        /** Efek teks pemenang (K-23): punch (bawaan), shine, fade — masing-masing + glow sesaat. */
        efekTeks(card, mat, tex, text) {
            const gsap = global.gsap;
            const label = card.label;
            if (!gsap) { mat.alpha = 1; return Promise.resolve(); }

            const glow = label.metadata;
            const tl = gsap.timeline({ paused: true });
            if (this.opsi.efekTeks === 'fade') {
                tl.fromTo(mat, { alpha: 0 }, { alpha: 1, duration: 0.6, ease: 'power1.out' })
                  .fromTo(glow, { glow: 0.6 }, { glow: 0, duration: 1, ease: 'power2.out' }, 0);
            } else if (this.opsi.efekTeks === 'shine') {
                const sapu = { p: 0 };
                tl.fromTo(mat, { alpha: 0 }, { alpha: 1, duration: 0.15 })
                  .fromTo(glow, { glow: 1 }, { glow: 0, duration: 1.1, ease: 'power2.out' }, 0)
                  .to(sapu, { p: 1, duration: 0.75, ease: 'power1.inOut', onUpdate: () => this.drawWinnerText(tex, text, sapu.p) }, 0.05)
                  .add(() => this.drawWinnerText(tex, text));
            } else { // punch
                tl.fromTo(label.scaling, { x: 1.35, y: 1.35 }, { x: 1, y: 1, duration: 0.45, ease: 'back.out(2)' })
                  .fromTo(mat, { alpha: 0 }, { alpha: 1, duration: 0.2 }, 0)
                  .fromTo(glow, { glow: 1 }, { glow: 0, duration: 0.9, ease: 'power2.out' }, 0);
            }
            return new Promise(resolve => { tl.eventCallback('onComplete', resolve); tl.play(); });
        }

        /**
         * Kotak kembali kosong: "?" 3D beranimasi (bawaan, siap diundi lagi) atau,
         * dengan opts.statis, placeholder diam samar (kuota yang tidak terisi).
         */
        kosongkan(index, opts = {}) {
            const card = this.cards[index];
            if (!card) return;
            if (global.gsap) global.gsap.killTweensOf([card.label.scaling, card.label.metadata]);
            card.state = 'idle';
            card.row = -1;
            card.tanya.setEnabled(!opts.statis);
            card.label.setEnabled(!!opts.statis);
            card.label.material = this.placeholderMat;
            card.label.scaling.setAll(1);
            card.label.position.y = 0;
            card.label.rotation.z = 0;
            card.label.metadata.glow = 0;
            card.menang = null;
            this.setLabelUV(card, -1);
        }

        resetCards() {
            this.cards.forEach((card, i) => this.kosongkan(i));
        }

        clearCards() {
            this.cards.forEach(c => {
                if (global.gsap) global.gsap.killTweensOf([c.label.scaling, c.label.metadata]);
                this.glow.removeExcludedMesh(c.tanya);
                c.node.dispose(false, true);
            });
            this.cards = [];
            this.disposables.forEach(d => { try { d.dispose(); } catch (e) { /* sudah dibuang */ } });
            this.disposables = [];
            this.atlasMats.forEach(m => { m.emissiveTexture && m.emissiveTexture.dispose(); m.dispose(); });
            this.atlasMats = [];
            this.boxTex = null;
        }

        // ------------------------------------------------------------------
        // Efek
        // ------------------------------------------------------------------

        /**
         * Percikan kecil dari tengah teks saat nama pemenang tampil. Mode buka
         * satu-satu (masih ada kotak yang mengacak) → + semburan kecil kiri & kanan;
         * perayaan penuh menunggu kotak terakhir (celebrate) (R-23).
         */
        burst(card) {
            if (this.opsi.efek === 'none') return;
            const pal = this.opsi.palet;
            const ps = new B.ParticleSystem('burst', 260, this.scene);
            ps.particleTexture = this.sparkleTex;
            ps.emitter = card.node.position.add(new B.Vector3(0, 0, -0.3));
            ps.createBoxEmitter(new B.Vector3(-1, -0.6, -0.5), new B.Vector3(1, 1, 0.5), new B.Vector3(-card.w * 0.35, -card.h * 0.2, 0), new B.Vector3(card.w * 0.35, card.h * 0.2, 0));
            ps.color1 = hexToColor4(pal.emas);
            ps.color2 = hexToColor4(pal.putih);
            ps.colorDead = new B.Color4(1, 1, 1, 0);
            ps.minSize = 0.04; ps.maxSize = 0.16;
            ps.minLifeTime = 0.5; ps.maxLifeTime = 1.3;
            ps.minEmitPower = 1.5; ps.maxEmitPower = 4.5;
            ps.gravity = new B.Vector3(0, -6, 0);
            ps.blendMode = B.ParticleSystem.BLENDMODE_ADD;
            ps.manualEmitCount = Math.round(160 * this.opsi.intensitas);
            ps.targetStopDuration = 1.6;
            this.buangSetelahSelesai(ps);
            ps.start();

            if (this.cards.some(c => c.state === 'spinning')) this.semburanSisi();
        }

        /** Semburan kecil dari sisi kiri & kanan (sekali per ±0,9 s). */
        semburanSisi() {
            if (this.opsi.efek === 'none') return;
            if (this.tEfek - this.semburanTerakhir < 0.9) return;
            this.semburanTerakhir = this.tEfek;
            if (this.opsi.efek === 'fireworks') {
                this.ledakan(this.W * 0.08, this.H * 0.35, { kecil: true });
                this.ledakan(this.W * 0.92, this.H * 0.35, { kecil: true });
                return;
            }
            const n = Math.round((90 + this.W / 12) * this.opsi.intensitas * this.faktorPartikel());
            this.semburConfetti([{ s: 'kiri', n: 0.5, t: 0 }, { s: 'kanan', n: 0.5, t: 0 }], n, 6);
        }

        // --- Pengukuran fps & penyesuaian jumlah partikel -------------------

        /**
         * Faktor jumlah partikel dari fps terkini (engine.getFps(), rata-rata ±60
         * frame): ≥ 50 fps penuh, makin rendah makin sedikit. scene.adaptif = false
         * mematikan penyesuaian (untuk pengukuran).
         */
        faktorPartikel() {
            if (this.adaptif === false) return 1;
            const f = this.engine.getFps();
            if (!Number.isFinite(f) || f >= 50) return 1;
            return f >= 42 ? 0.75 : f >= 32 ? 0.55 : 0.4;
        }

        /** Catat fps selama perayaan → this.statFps {min, rata, n, faktor} (diagnosa/uji performa). */
        mulaiStatFps(detik) {
            this.statFps = { sampel: [], sampai: this.tEfek + detik, berikut: this.tEfek + 0.5, faktor: this.faktorPartikel(), min: null, rata: null, n: 0 };
        }

        catatFps() {
            const s = this.statFps;
            if (!s || this.tEfek > s.sampai || this.tEfek < s.berikut) return;
            s.berikut = this.tEfek + 0.25;
            s.sampel.push(this.engine.getFps());
            s.n = s.sampel.length;
            s.min = Math.round(Math.min(...s.sampel) * 10) / 10;
            s.rata = Math.round(s.sampel.reduce((a, b) => a + b, 0) / s.n * 10) / 10;
        }

        // --- Kembang api -----------------------------------------------------

        /** Sistem partikel dengan satuan detik (updateSpeed 1/60 × rasio animasi = dt). */
        partikel(nama, kapasitas) {
            const ps = new B.ParticleSystem(nama, kapasitas, this.scene);
            ps.particleTexture = this.sparkleTex;
            ps.updateSpeed = 1 / 60;
            ps.blendMode = B.ParticleSystem.BLENDMODE_ADD;
            this.buangSetelahSelesai(ps);
            return ps;
        }

        /**
         * Buang sistem partikel setelah selesai TANPA membuang teksturnya. (disposeOnStop
         * bawaan Babylon ikut membuang particleTexture — sparkleTex dipakai bersama oleh
         * bintang & semua efek, sehingga efek berikutnya tidak pernah tampil.) Sistem
         * wajib berhenti sendiri: targetStopDuration atau stop().
         */
        buangSetelahSelesai(ps) {
            ps.disposeOnStop = false;
            ps.onAnimationEnd = () => this.scene.onAfterRenderObservable.addOnce(() => ps.dispose(false));
        }

        /**
         * Satu ledakan di titik panggung (x,y), di belakang kotak (z = 2).
         * opts: kecil (semburan sisi / pecahan crossette), crossette (pecah lagi
         * jadi 4 ledakan kecil), warna (hex).
         */
        ledakan(x, y, opts = {}) {
            const pal = this.opsi.palet;
            const faktor = this.faktorPartikel();
            const inten = this.opsi.intensitas;
            const kecil = !!opts.kecil;
            const warna = hexToColor4(opts.warna || acak(pal.kembangApi));
            const pos = this.toWorldAt(x, y, 2);
            const skala = Math.min(this.W, this.H) / 1080;

            const ps = this.partikel('fw', kecil ? 120 : 520);
            ps.emitter = pos;
            ps.createSphereEmitter(0.05, 0);
            // Bola pipih di arah z: ledakan menyebar di bidang layar, tidak menabrak kotak di depan
            ps.startDirectionFunction = (wm, dir) => {
                const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u);
                dir.copyFromFloats(r * Math.cos(a), r * Math.sin(a), u * 0.3);
            };
            ps.addColorGradient(0, new B.Color4(1, 1, 1, 1));
            ps.addColorGradient(0.08, warna);
            ps.addColorGradient(0.65, warna);
            ps.addColorGradient(1, new B.Color4(warna.r, warna.g, warna.b, 0));
            ps.addSizeGradient(0, (kecil ? 0.12 : 0.19) * skala);
            ps.addSizeGradient(1, 0.05 * skala);
            ps.addDragGradient(0, 0);
            ps.addDragGradient(1, 0.92);
            ps.minLifeTime = kecil ? 0.6 : 1.1; ps.maxLifeTime = kecil ? 1.0 : 1.9;
            ps.minEmitPower = (kecil ? 2 : 4.5) * skala; ps.maxEmitPower = (kecil ? 3.2 : 7) * skala;
            ps.gravity = new B.Vector3(0, -2.2 * skala, 0);
            ps.manualEmitCount = Math.round((kecil ? 70 : 300) * inten * faktor);
            ps.targetStopDuration = kecil ? 1.2 : 2.2;
            ps.start();

            if (kecil) return;

            // Sparkle sisa yang berkelip di area ledakan
            const sisa = this.partikel('fwSisa', 120);
            sisa.emitter = pos.clone();
            sisa.createSphereEmitter(2.2 * skala, 0.9);
            // Alfa naik-turun sepanjang umur = berkelip
            [[0, 0], [0.1, 1], [0.22, 0.12], [0.34, 1], [0.48, 0.1], [0.6, 0.9], [0.76, 0.1], [0.88, 0.7], [1, 0]].forEach(([t, a]) => {
                sisa.addColorGradient(t, new B.Color4(1, 0.95, 0.85, a));
            });
            sisa.minSize = 0.03 * skala; sisa.maxSize = 0.07 * skala;
            sisa.minLifeTime = 0.8; sisa.maxLifeTime = 1.7;
            sisa.minEmitPower = 0.05; sisa.maxEmitPower = 0.3;
            sisa.gravity = new B.Vector3(0, -0.7 * skala, 0);
            sisa.manualEmitCount = Math.round(80 * inten * faktor);
            sisa.targetStopDuration = 2.6;
            this.nanti(550, () => sisa.start());

            // Crossette: pecah lagi menjadi 4 ledakan kecil menyilang
            if (opts.crossette) {
                const r = 110 * skala;
                const sudut0 = Math.random() * Math.PI / 2;
                this.nanti(480, () => {
                    for (let j = 0; j < 4; j++) {
                        const a = sudut0 + j * Math.PI / 2;
                        this.ledakan(x + Math.cos(a) * r, y + Math.sin(a) * r, { kecil: true, warna: opts.warnaPecah || acak(pal.kembangApi) });
                    }
                });
            }
        }

        /** Roket: ekor naik dari bawah panggung lalu meledak di (x,y). */
        roket(x, y, opts = {}) {
            const gsap = global.gsap;
            if (!gsap) { this.ledakan(x, y, opts); return; }
            const skala = Math.min(this.W, this.H) / 1080;
            const x0 = x + (Math.random() - 0.5) * this.W * 0.04;
            const awal = this.toWorldAt(x0, this.H * 1.03, 2);
            const akhir = this.toWorldAt(x, y, 2);
            const pos = awal.clone();

            const ekor = this.partikel('roket', 160);
            ekor.emitter = pos;
            ekor.createPointEmitter(new B.Vector3(-0.15, -1, 0), new B.Vector3(0.15, -0.4, 0));
            ekor.color1 = new B.Color4(1, 0.85, 0.5, 0.9);
            ekor.color2 = new B.Color4(1, 0.95, 0.8, 0.7);
            ekor.colorDead = new B.Color4(1, 0.5, 0.1, 0);
            ekor.minSize = 0.025 * skala; ekor.maxSize = 0.06 * skala;
            ekor.minLifeTime = 0.2; ekor.maxLifeTime = 0.45;
            ekor.minEmitPower = 0.3; ekor.maxEmitPower = 1;
            ekor.gravity = new B.Vector3(0, -1.5, 0);
            ekor.emitRate = 260;
            ekor.start();

            const durasi = 0.55 + Math.random() * 0.35;
            const tw = gsap.to(pos, {
                x: akhir.x, y: akhir.y, duration: durasi, ease: 'power2.out',
                onComplete: () => {
                    this.tweenEfek.delete(tw);
                    ekor.stop();
                    if (!this.dibuang) this.ledakan(x, y, opts);
                },
            });
            this.tweenEfek.add(tw);
        }

        /**
         * Pertunjukan kembang api: count ledakan (bawaan 21 → 18–24 menurut
         * intensitas) tersebar kiri / kanan / atas selama `durasi` ms, sebagian
         * crossette, masing-masing didahului roket dari bawah.
         */
        fireworksShow(count = 21, durasi = 4800) {
            if (!this.pakaiEfek('fireworks')) return;
            const n = Math.max(10, Math.min(24, Math.round(count * Math.sqrt(this.opsi.intensitas))));
            const zona = {
                kiri: () => [this.W * (0.04 + Math.random() * 0.24), this.H * (0.1 + Math.random() * 0.42)],
                kanan: () => [this.W * (0.72 + Math.random() * 0.24), this.H * (0.1 + Math.random() * 0.42)],
                atas: () => [this.W * (0.22 + Math.random() * 0.56), this.H * (0.05 + Math.random() * 0.2)],
            };
            const urut = ['kiri', 'kanan', 'atas'];
            const mulai = Math.floor(Math.random() * 3);
            const langkah = durasi / n;
            for (let i = 0; i < n; i++) {
                const nama = urut[(i + mulai) % 3];
                const jeda = Math.max(0, i * langkah + (Math.random() - 0.5) * langkah * 0.6);
                const crossette = Math.random() < 0.3;
                this.nanti(jeda, () => {
                    // fps rendah → lewati sebagian ledakan berikutnya (adaptif)
                    if (Math.random() > Math.max(0.5, this.faktorPartikel())) return;
                    const [x, y] = zona[nama]();
                    this.roket(x, y, { crossette });
                });
            }
        }

        // --- Confetti ----------------------------------------------------------

        /**
         * Confetti 4 sisi (R-23): hujan dari atas + meriam sudut kiri-bawah & kanan-
         * bawah ke atas-tengah + semburan sisi kiri & kanan + semburan bawah tengah,
         * dalam 3 gelombang (0 s, 1,2 s, 2,5 s). Jumlah keping ≤ 2.500 menurut ukuran
         * panggung × intensitas × fps.
         */
        confetti(seconds = 7) {
            if (!this.pakaiEfek('confetti')) return;
            const n = Math.round(Math.min(2500, (700 + this.W * 0.56) * this.opsi.intensitas) * this.faktorPartikel());
            const hujan = Math.max(2, seconds - 3);
            this.semburConfetti([
                { s: 'kiriBawah', n: 0.14, t: 0 }, { s: 'kananBawah', n: 0.14, t: 0 },
                { s: 'bawah', n: 0.06, t: 0.1 }, { s: 'atas', n: 0.12, t: 0, sebar: hujan },
                { s: 'kiri', n: 0.1, t: 1.2 }, { s: 'kanan', n: 0.1, t: 1.2 }, { s: 'atas', n: 0.1, t: 1.2, sebar: hujan },
                { s: 'kiriBawah', n: 0.08, t: 2.5 }, { s: 'kananBawah', n: 0.08, t: 2.5 },
                { s: 'bawah', n: 0.04, t: 2.6 }, { s: 'atas', n: 0.04, t: 2.5, sebar: hujan },
            ], n, seconds + 6);
        }

        /**
         * Satu kumpulan confetti (SolidParticleSystem): persegi panjang, pita panjang
         * berputar & lingkaran kecil, dengan gravitasi + hambatan udara (linear).
         * @param {{s:string, n:number, t:number, sebar?:number}[]} rencana sumber,
         *        porsi jumlah, waktu lahir (s), sebaran waktu lahir (hujan)
         * @param {number} total jumlah keping
         * @param {number} umur detik sampai kumpulan dibuang
         */
        semburConfetti(rencana, total, umur) {
            total = Math.round(total);
            if (total < 8) return;
            const nRect = Math.round(total * 0.55), nPita = Math.round(total * 0.2), nBulat = Math.max(1, total - nRect - nPita);
            const sps = new B.SolidParticleSystem('confetti', this.scene, { updatable: true, isPickable: false });
            const bentuk = [
                [B.MeshBuilder.CreatePlane('cfRect', { width: 0.16, height: 0.1, sideOrientation: B.Mesh.DOUBLESIDE }, this.scene), nRect, 'rect'],
                [B.MeshBuilder.CreatePlane('cfPita', { width: 0.045, height: 0.38, sideOrientation: B.Mesh.DOUBLESIDE }, this.scene), nPita, 'pita'],
                [B.MeshBuilder.CreateDisc('cfBulat', { radius: 0.05, tessellation: 10, sideOrientation: B.Mesh.DOUBLESIDE }, this.scene), nBulat, 'bulat'],
            ];
            const jenisShape = [];
            bentuk.forEach(([m, jml, jenis]) => { if (jml > 0) { sps.addShape(m, jml); jenisShape.push(jenis); } m.dispose(); });
            const mesh = sps.buildMesh();
            const mat = new B.StandardMaterial('cfMat', this.scene);
            mat.disableLighting = true;
            mat.backFaceCulling = false;
            mat.emissiveColor = B.Color3.White();
            mesh.material = mat;
            mesh.hasVertexAlpha = false;
            mesh.alwaysSelectAsActiveMesh = true;
            this.tanpaGlow(mesh);
            sps.computeBoundingBox = false;

            // Bagikan keping ke sumber sesuai porsi (acak agar bentuk tercampur)
            const sumber = [];
            const jumlahPorsi = rencana.reduce((a, r) => a + r.n, 0);
            rencana.forEach(r => { for (let i = 0, m = Math.round(r.n / jumlahPorsi * total); i < m; i++) sumber.push(r); });
            while (sumber.length < total) sumber.push(rencana[0]);
            for (let i = sumber.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sumber[i], sumber[j]] = [sumber[j], sumber[i]]; }

            const colors = this.opsi.palet.confetti.map(h => hexToColor4(h));
            const hw = this.W / PX / 2, hh = this.H / PX / 2;
            const G = 4.5;
            const HAMBAT = { rect: 1.35, pita: 2.1, bulat: 0.95 };
            const rnd = (a, b) => a + Math.random() * (b - a);

            /** Kecepatan awal agar keping (hambatan d) tiba di (tx,ty) dari (x,y) dalam T detik. */
            const bidik = (x, y, tx, ty, d, T) => {
                const e = 1 - Math.exp(-d * T);
                return [(tx - x) * d / e, (ty - y + G * T / d) * d / e - G / d];
            };

            const batch = { sps, mesh, mat, mulai: this.tEfek, sampai: this.tEfek + umur, faktor: 1 };
            sps.initParticles = () => {
                sps.particles.forEach((p, idx) => {
                    const r = sumber[idx] || rencana[0];
                    const jenis = jenisShape[p.shapeId] || 'rect';
                    const d = HAMBAT[jenis] * rnd(0.85, 1.15);
                    const z = rnd(-4.5, -0.5);
                    const k = (CAM_DIST + z) / CAM_DIST;
                    let x, y, vx, vy, lahir = r.t + Math.random() * 0.25;
                    switch (r.s) {
                        case 'kiriBawah':
                        case 'kananBawah': {
                            const arah = r.s === 'kiriBawah' ? 1 : -1;
                            x = -arah * hw * rnd(0.98, 1.04); y = -hh * rnd(0.98, 1.04);
                            [vx, vy] = bidik(x, y, arah * hw * rnd(-0.35, 0.3), hh * rnd(0.05, 0.9), d, rnd(0.8, 1.3));
                            break;
                        }
                        case 'kiri':
                        case 'kanan': {
                            const arah = r.s === 'kiri' ? 1 : -1;
                            x = -arah * hw * 1.03; y = hh * rnd(-0.25, 0.55);
                            [vx, vy] = bidik(x, y, -arah * hw * rnd(0.1, 0.75), y + hh * rnd(0.05, 0.5), d, rnd(0.7, 1.2));
                            break;
                        }
                        case 'bawah':
                            x = hw * rnd(-0.12, 0.12); y = -hh * 1.03;
                            [vx, vy] = bidik(x, y, hw * rnd(-0.55, 0.55), hh * rnd(-0.1, 0.85), d, rnd(0.9, 1.4));
                            break;
                        default: // atas: hujan
                            x = hw * rnd(-1.05, 1.05); y = hh * rnd(1.04, 1.25);
                            vx = rnd(-0.5, 0.5); vy = -rnd(0.3, 1.3);
                            lahir = r.t + Math.random() * (r.sebar || 3);
                    }
                    p.position.set(x * k, y * k, z);
                    p.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
                    p.warna = colors[Math.floor(Math.random() * colors.length)];
                    p.color = p.warna.clone();
                    p.isVisible = false;
                    p.cf = {
                        lahir, hidup: false, mati: false, k, d,
                        vx: vx * k, vy: vy * k,
                        spin: jenis === 'pita'
                            ? new B.Vector3(rnd(-3, 3), rnd(8, 14) * (Math.random() < 0.5 ? -1 : 1), rnd(-2, 2))
                            : new B.Vector3(rnd(-8, 8), rnd(-8, 8), rnd(-4, 4)),
                        sway: Math.random() * Math.PI * 2,
                        swayAmp: rnd(0.3, 0.9) * (jenis === 'bulat' ? 0.4 : 1),
                        bawah: -(hh * k) * 1.1,
                    };
                });
            };
            sps.updateParticle = p => {
                const c = p.cf;
                if (c.mati) return p;
                const t = this.tEfek - batch.mulai;
                if (!c.hidup) {
                    if (t < c.lahir) return p;
                    // Lahir: fps rendah → sebagian keping gelombang berikutnya tidak dimunculkan
                    if (Math.random() > batch.faktor) { c.mati = true; return p; }
                    c.hidup = true;
                    p.isVisible = true;
                }
                const dt = batch.dt;
                const hambat = Math.exp(-c.d * dt);
                c.vy -= G * c.k * dt;
                c.vx *= hambat; c.vy *= hambat;
                // Melayang-layang saat sudah pelan (jatuh)
                const pelan = Math.max(0, 1 - Math.hypot(c.vx, c.vy) / 6);
                c.sway += dt * 2.4;
                p.position.x += (c.vx + Math.sin(c.sway) * c.swayAmp * pelan) * dt;
                p.position.y += c.vy * dt;
                p.rotation.x += c.spin.x * dt;
                p.rotation.y += c.spin.y * dt;
                p.rotation.z += c.spin.z * dt;
                // Kilau saat berputar (sisi miring lebih gelap)
                const kilau = 0.55 + 0.45 * Math.abs(Math.cos(p.rotation.x) * Math.cos(p.rotation.y));
                p.color.r = p.warna.r * kilau; p.color.g = p.warna.g * kilau; p.color.b = p.warna.b * kilau;
                if (p.position.y < c.bawah) { c.mati = true; p.isVisible = false; }
                return p;
            };
            sps.initParticles();
            sps.setParticles();
            batch.dt = 0;
            this.cfBatches.push(batch);
        }

        /** Gerakkan semua kumpulan confetti; buang yang sudah selesai. */
        tickConfetti(dt) {
            if (!this.cfBatches.length) return;
            const faktor = this.faktorPartikel();
            this.cfBatches = this.cfBatches.filter(b => {
                if (this.tEfek > b.sampai) { b.mesh.dispose(); b.mat.dispose(); return false; }
                b.dt = dt;
                b.faktor = Math.min(b.faktor, faktor);
                b.sps.setParticles();
                return true;
            });
        }

        /**
         * Efek perayaan yang aktif untuk opsi.efek: both = confetti + kembang api,
         * mega = semua efek (confetti, kembang api, koin, air mancur, cincin cahaya).
         */
        pakaiEfek(jenis) {
            const e = this.opsi.efek;
            if (e === 'none') return false;
            if (e === 'mega' || e === jenis) return true;
            return e === 'both' && (jenis === 'confetti' || jenis === 'fireworks');
        }

        celebrate() {
            this.mulaiStatFps(8);
            this.rayakanSinar(8);
            this.confetti(7);
            this.fireworksShow(21, 4800);
            this.hujanKoin(7);
            this.airMancur(4.5);
            if (this.pakaiEfek('koin') || this.pakaiEfek('airmancur')) this.cincinCahaya();
        }

        // --- Hujan koin emas 3D ------------------------------------------------

        /**
         * Koin emas 3D (SolidParticleSystem, material berpencahayaan + lampu kilap):
         * semburan dari bawah tengah lalu hujan dari atas, berputar sehingga berkilat.
         * Jumlah menurut ukuran panggung × intensitas × fps.
         */
        hujanKoin(seconds = 7) {
            if (!this.pakaiEfek('koin')) return;
            const total = Math.round(Math.min(900, (180 + this.W * 0.12) * this.opsi.intensitas) * this.faktorPartikel());
            if (total < 8) return;
            if (!this.lampuKoin) {
                // Lampu hanya memengaruhi material berpencahayaan (koin); latar, kotak & teks unlit
                this.lampuKoin = new B.DirectionalLight('lampuKoin', new B.Vector3(-0.4, -0.6, 1), this.scene);
                this.lampuKoin.intensity = 1.6;
                this.lampuKoin.specular = new B.Color3(1, 0.95, 0.75);
            }
            const sps = new B.SolidParticleSystem('koin', this.scene, { updatable: true, isPickable: false });
            const bentuk = B.MeshBuilder.CreateCylinder('koinBentuk', { diameter: 0.34, height: 0.045, tessellation: 28 }, this.scene);
            sps.addShape(bentuk, total);
            bentuk.dispose();
            const mesh = sps.buildMesh();
            const mat = new B.StandardMaterial('koinMat', this.scene);
            mat.diffuseColor = new B.Color3(1, 0.78, 0.25);
            mat.specularColor = new B.Color3(1, 0.93, 0.6);
            mat.specularPower = 28;
            mat.emissiveColor = new B.Color3(0.32, 0.22, 0.03);
            mat.backFaceCulling = false;
            mesh.material = mat;
            mesh.alwaysSelectAsActiveMesh = true;
            this.tanpaGlow(mesh);
            sps.computeBoundingBox = false;

            const hw = this.W / PX / 2, hh = this.H / PX / 2;
            const G = 5.2;
            const rnd = (a, b) => a + Math.random() * (b - a);
            const emas = [new B.Color4(1, 0.84, 0.3, 1), new B.Color4(1, 0.74, 0.18, 1), new B.Color4(1, 0.9, 0.5, 1), new B.Color4(0.95, 0.66, 0.12, 1)];
            const batch = { sps, mesh, mat, mulai: this.tEfek, sampai: this.tEfek + seconds + 4, faktor: 1, dt: 0 };
            sps.initParticles = () => {
                sps.particles.forEach((p, i) => {
                    const z = rnd(-4, -0.6);
                    const k = (CAM_DIST + z) / CAM_DIST;
                    const sembur = i < total * 0.35;
                    let x, y, vx, vy, lahir;
                    if (sembur) { // air mancur koin dari bawah tengah
                        x = hw * rnd(-0.08, 0.08); y = -hh * 1.05;
                        vx = rnd(-3.2, 3.2); vy = rnd(7, 10.5) * Math.sqrt(hh / 5.4);
                        lahir = Math.random() * 0.9;
                    } else { // hujan dari atas
                        x = hw * rnd(-1.05, 1.05); y = hh * rnd(1.05, 1.3);
                        vx = rnd(-0.4, 0.4); vy = -rnd(0.5, 2);
                        lahir = 0.6 + Math.random() * (seconds - 2.5);
                    }
                    p.position.set(x * k, y * k, z);
                    p.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
                    p.scaling.setAll(rnd(0.75, 1.25));
                    p.color = emas[i % emas.length].clone();
                    p.isVisible = false;
                    p.kn = { lahir, hidup: false, mati: false, k, vx: vx * k, vy: vy * k, spin: new B.Vector3(rnd(4, 11) * (Math.random() < 0.5 ? -1 : 1), rnd(-2, 2), rnd(-3, 3)), bawah: -(hh * k) * 1.15 };
                });
            };
            sps.updateParticle = p => {
                const c = p.kn;
                if (c.mati) return p;
                if (!c.hidup) {
                    if (this.tEfek - batch.mulai < c.lahir) return p;
                    if (Math.random() > batch.faktor) { c.mati = true; return p; }
                    c.hidup = true;
                    p.isVisible = true;
                }
                const dt = batch.dt;
                c.vy -= G * c.k * dt;
                c.vx *= Math.exp(-0.25 * dt);
                c.vy = Math.max(c.vy, -9 * c.k); // kecepatan jatuh terbatas (hambatan udara)
                p.position.x += c.vx * dt;
                p.position.y += c.vy * dt;
                p.rotation.x += c.spin.x * dt;
                p.rotation.y += c.spin.y * dt;
                p.rotation.z += c.spin.z * dt;
                if (p.position.y < c.bawah && c.vy < 0) { c.mati = true; p.isVisible = false; }
                return p;
            };
            sps.initParticles();
            sps.setParticles();
            this.cfBatches.push(batch);
        }

        // --- Air mancur partikel GPU -------------------------------------------

        /**
         * Air mancur partikel dari sudut kiri-bawah, kanan-bawah & tengah bawah:
         * GPUParticleSystem (WebGL2, puluhan ribu partikel) atau ParticleSystem biasa
         * bila GPU tidak mendukung. Berhenti memancar setelah `detik`, lalu dibuang.
         */
        airMancur(detik = 4.5) {
            if (!this.pakaiEfek('airmancur')) return;
            const gpu = !!(B.GPUParticleSystem && B.GPUParticleSystem.IsSupported);
            const faktor = this.faktorPartikel() * this.opsi.intensitas;
            const skala = Math.min(this.W, this.H) / 1080;
            const pal = this.opsi.palet;
            const sumber = [
                { x: this.W * 0.06, y: this.H * 1.02, arah: 0.42, warna: pal.emas },
                { x: this.W * 0.94, y: this.H * 1.02, arah: -0.42, warna: pal.kembangApi[4] || pal.putih },
                { x: this.W * 0.5, y: this.H * 1.02, arah: 0, warna: pal.putih },
            ];
            sumber.forEach((sb, i) => {
                const kapasitas = Math.round((gpu ? 16000 : 2200) * faktor);
                if (kapasitas < 50) return;
                const ps = gpu
                    ? new B.GPUParticleSystem('airMancur' + i, { capacity: kapasitas }, this.scene)
                    : new B.ParticleSystem('airMancur' + i, kapasitas, this.scene);
                ps.particleTexture = this.sparkleTex;
                ps.emitter = this.toWorldAt(sb.x, sb.y, 1.5);
                ps.updateSpeed = 1 / 60;
                // Pancaran ke atas, dimiringkan ke tengah panggung (arah) dengan sebaran kecil
                ps.createPointEmitter(new B.Vector3(sb.arah - 0.17, 1, -0.06), new B.Vector3(sb.arah + 0.17, 1, 0.06));
                const warna = hexToColor4(sb.warna, 1);
                ps.color1 = new B.Color4(1, 1, 1, 1);
                ps.color2 = warna;
                ps.colorDead = new B.Color4(warna.r, warna.g, warna.b, 0);
                ps.minSize = 0.03 * skala; ps.maxSize = 0.11 * skala;
                ps.minLifeTime = 1.4; ps.maxLifeTime = 2.6;
                ps.minEmitPower = 8.5 * skala; ps.maxEmitPower = 12.5 * skala;
                ps.gravity = new B.Vector3(0, -7.5 * skala, 0);
                ps.emitRate = Math.round((gpu ? 5200 : 700) * faktor);
                ps.blendMode = B.ParticleSystem.BLENDMODE_ADD;
                ps.targetStopDuration = detik;
                if (!gpu) this.buangSetelahSelesai(ps);
                this.nanti(i * 250, () => ps.start());
                // GPU: dibuang setelah partikel terakhir mati (CPU dibuang buangSetelahSelesai)
                if (gpu) this.nanti(i * 250 + (detik + 3) * 1000, () => ps.dispose(false));
            });
        }

        // --- Cincin cahaya -------------------------------------------------------

        /** Gelombang cincin cahaya dari tengah panggung (3 cincin bergiliran) di belakang kotak. */
        cincinCahaya() {
            const gsap = global.gsap;
            if (!gsap) return;
            if (!this.cincinTex) {
                const S = 256;
                const t = new B.DynamicTexture('cincinTex', { width: S, height: S }, this.scene, false);
                const c = t.getContext();
                const g = c.createRadialGradient(S / 2, S / 2, S * 0.36, S / 2, S / 2, S / 2);
                g.addColorStop(0, 'rgba(0,0,0,0)');
                g.addColorStop(0.55, 'rgba(0,0,0,1)');
                g.addColorStop(1, 'rgba(0,0,0,0)');
                c.clearRect(0, 0, S, S);
                c.fillStyle = g;
                c.fillRect(0, 0, S, S);
                t.hasAlpha = true;
                t.update();
                this.cincinTex = t;
            }
            const ukuran = Math.max(this.W, this.H) / PX;
            for (let i = 0; i < 3; i++) {
                const bidang = B.MeshBuilder.CreatePlane('cincin' + i, { size: 1 }, this.scene);
                bidang.position = this.toWorldAt(this.W / 2, this.H * 0.55, 1.2);
                bidang.isPickable = false;
                const mat = this.materialTetap('cincinMat' + i, this.cincinTex, { tint: i === 1 ? this.opsi.palet.putih : this.opsi.palet.emas, additive: true });
                mat.alpha = 0;
                bidang.material = mat;
                this.tanpaGlow(bidang);
                const tl = gsap.timeline({ delay: i * 0.45, onComplete: () => { this.tweenEfek.delete(tl); bidang.dispose(); mat.dispose(); } });
                tl.fromTo(bidang.scaling, { x: 0.2, y: 0.2 }, { x: ukuran * 1.3, y: ukuran * 1.3, duration: 1.8, ease: 'power2.out' }, 0)
                  .fromTo(mat, { alpha: 0.95 * Math.min(1, this.opsi.intensitas) }, { alpha: 0, duration: 1.8, ease: 'power1.in' }, 0);
                this.tweenEfek.add(tl);
            }
        }

        /** Hentikan semua efek yang sedang/akan berjalan (timer, tween roket, confetti). */
        hentikanEfek() {
            this.timerEfek.forEach(id => clearTimeout(id));
            this.timerEfek.clear();
            this.tweenEfek.forEach(tw => tw.kill());
            this.tweenEfek.clear();
            this.cfBatches.forEach(b => { b.mesh.dispose(); b.mat.dispose(); });
            this.cfBatches = [];
        }

        // ------------------------------------------------------------------
        // Loop
        // ------------------------------------------------------------------

        tick(dt) {
            this.time += dt;
            this.tickEfek(dt);
            this.tickUlang(Math.min(dt, 0.1));
            // Mengacak: tiap kotak berganti nama tiap 60–90 ms (interval acak per kotak)
            for (const card of this.cards) {
                if (card.state !== 'spinning') continue;
                card.swapIn -= dt;
                if (card.swapIn <= 0) {
                    card.swapIn = 0.06 + Math.random() * 0.03;
                    this.lompatNama(card);
                }
            }
        }

        dispose() {
            this.dibuang = true;
            this.hentikanEfek();
            this.clearCards();
            this.engine.stopRenderLoop();
            this.scene.dispose();
            this.engine.dispose();
        }
    }

    /**
     * Gambar latar layar (R-20) dimuat SEKALI per halaman, sebelum scene dibangun:
     * scene baru (mis. pratinjau yang dibangun ulang) memakai gambar yang sama
     * tanpa memuat ulang. Gagal dimuat → null (gradien bawaan).
     */
    const latarCache = { url: null, img: null, promise: null };

    /**
     * @param {string|null} url URL gambar latar (CFG.latar) — berkas lokal
     * @param {number} [batasMs] batas tunggu; gambar yang terlambat tetap dipasang begitu siap
     * @returns {Promise<HTMLImageElement|null>}
     */
    Scene3D.muatLatar = function (url, batasMs = 6000) {
        url = url || null;
        if (latarCache.promise && latarCache.url === url) {
            return Promise.race([latarCache.promise, new Promise(r => setTimeout(() => r(null), batasMs))]);
        }
        latarCache.url = url;
        latarCache.img = null;
        if (!url) return (latarCache.promise = Promise.resolve(null));
        latarCache.promise = new Promise(resolve => {
            const img = new Image();
            img.onload = () => {
                const siap = () => {
                    if (latarCache.url === url) latarCache.img = img;
                    resolve(img);
                };
                img.decode ? img.decode().then(siap, siap) : siap();
            };
            img.onerror = () => {
                console.warn('Gambar latar tidak dapat dimuat, memakai gradien bawaan:', url);
                resolve(null);
            };
            img.src = url;
        });
        return Promise.race([latarCache.promise, new Promise(r => setTimeout(() => r(null), batasMs))]);
    };

    // Mulai memuat sedini mungkin (skrip ini dimuat setelah window.UNDIAN)
    if (global.UNDIAN && global.UNDIAN.latar) Scene3D.muatLatar(global.UNDIAN.latar);

    global.UndianScene3D = Scene3D;
})(window);
