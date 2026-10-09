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
 * - Efek: latar gradien, sinar panggung, partikel bintang, ledakan partikel
 *   saat nama pemenang tampil, kembang api, confetti 3D (SolidParticleSystem).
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
        // Latar: gradien, sinar panggung, bintang
        // ------------------------------------------------------------------

        buildBackground() {
            const pal = this.opsi.palet;
            const depth = 10;
            const grow = (CAM_DIST + depth) / CAM_DIST * 1.05;
            const w = this.W / PX * grow, h = this.H / PX * grow;

            const texW = 1024, texH = Math.max(64, Math.round(1024 * this.H / this.W));
            const bgTex = new B.DynamicTexture('bgTex', { width: texW, height: texH }, this.scene, false);
            const c = bgTex.getContext();
            const lg = c.createLinearGradient(0, 0, texW, texH);
            lg.addColorStop(0, pal.bg[0]);
            lg.addColorStop(0.55, pal.bg[1]);
            lg.addColorStop(1, pal.bg[2]);
            c.fillStyle = lg;
            c.fillRect(0, 0, texW, texH);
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
            bgTex.update();

            const bg = B.MeshBuilder.CreatePlane('bg', { width: w, height: h }, this.scene);
            bg.position.z = depth;
            bg.material = this.unlitMaterial('bgMat', bgTex, { opaque: true });
            this.disposables.pop(); // latar tidak ikut dibuang saat kotak dibangun ulang
            bg.isPickable = false;

            // Sinar panggung dari atas (putih-hangat)
            this.rays = [];
            if (this.opsi.sinar) {
                const rayTex = new B.DynamicTexture('rayTex', { width: 64, height: 512 }, this.scene, false);
                const rc = rayTex.getContext();
                const rgr = rc.createLinearGradient(0, 0, 0, 512);
                // Mode emisif: warna = emissiveColor, alfa dari tekstur (isi hitam)
                rgr.addColorStop(0, 'rgba(0,0,0,0.55)');
                rgr.addColorStop(1, 'rgba(0,0,0,0)');
                rc.fillStyle = rgr;
                rc.beginPath();
                rc.moveTo(28, 0); rc.lineTo(36, 0); rc.lineTo(64, 512); rc.lineTo(0, 512);
                rc.closePath();
                rc.fill();
                rayTex.hasAlpha = true;
                rayTex.update();

                const colors = pal.sinar;
                const count = this.W / this.H > 2 ? 9 : 6;
                const rayLen = this.H / PX * 1.6;
                for (let i = 0; i < count; i++) {
                    const pivot = new B.TransformNode('rayPivot' + i, this.scene);
                    pivot.position = this.toWorld(this.W * ((i + 0.5) / count), -this.H * 0.08, depth * 0.6);
                    const ray = B.MeshBuilder.CreatePlane('ray' + i, { width: this.H / PX * 0.35, height: rayLen }, this.scene);
                    ray.parent = pivot;
                    ray.position.y = -rayLen / 2;
                    const m = this.unlitMaterial('rayMat' + i, rayTex, { tint: colors[i % colors.length], additive: true });
                    this.disposables.pop();
                    m.alpha = 0.3 * this.opsi.intensitas;
                    ray.material = m;
                    ray.isPickable = false;
                    pivot.rotation.z = (Math.random() - 0.5) * 0.6;
                    this.rays.push({ pivot, base: pivot.rotation.z, phase: Math.random() * Math.PI * 2, speed: 0.25 + Math.random() * 0.35 });
                }
            }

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
            const g = tl.mode === 'manual'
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
            this.setLabelUV(card, -1);
            if (opts.onStop) opts.onStop();

            this.burst(card);
            return this.efekTeks(card, mat, tex, text);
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
            card.label.metadata.glow = 0;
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

        /** Percikan kecil dari tengah teks saat nama pemenang tampil. */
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
            ps.disposeOnStop = true;
            ps.targetStopDuration = 1.6;
            ps.start();
        }

        firework(x, y) {
            const pal = this.opsi.palet;
            const ps = new B.ParticleSystem('fw', 600, this.scene);
            ps.particleTexture = this.sparkleTex;
            ps.emitter = this.toWorld(x, y, 2);
            ps.createSphereEmitter(0.1, 0);
            ps.color1 = hexToColor4(acak(pal.kembangApi));
            ps.color2 = hexToColor4(pal.emas);
            ps.colorDead = new B.Color4(0, 0, 0, 0);
            ps.minSize = 0.05; ps.maxSize = 0.14;
            ps.minLifeTime = 0.9; ps.maxLifeTime = 1.8;
            ps.minEmitPower = 3; ps.maxEmitPower = 6;
            ps.gravity = new B.Vector3(0, -3.5, 0);
            ps.blendMode = B.ParticleSystem.BLENDMODE_ADD;
            ps.manualEmitCount = Math.round(380 * this.opsi.intensitas);
            ps.disposeOnStop = true;
            ps.targetStopDuration = 2.2;
            ps.start();
        }

        fireworksShow(count = 8, interval = 380) {
            if (this.opsi.efek === 'none' || this.opsi.efek === 'confetti') return;
            for (let i = 0; i < count; i++) {
                setTimeout(() => this.firework(this.W * (0.12 + Math.random() * 0.76), this.H * (0.12 + Math.random() * 0.35)), i * interval);
            }
        }

        /** Confetti 3D jatuh dari atas, berputar (SolidParticleSystem). */
        confetti(seconds = 6) {
            if (this.opsi.efek === 'none' || this.opsi.efek === 'fireworks') return;
            if (this.sps) { this.sps.mesh.dispose(); this.sps = null; }

            const count = Math.round(Math.min(900, 250 + this.W / 6) * this.opsi.intensitas);
            const sps = new B.SolidParticleSystem('confetti', this.scene, { updatable: true, isPickable: false });
            const piece = B.MeshBuilder.CreatePlane('cf', { width: 0.16, height: 0.09, sideOrientation: B.Mesh.DOUBLESIDE }, this.scene);
            sps.addShape(piece, count);
            piece.dispose();
            const mesh = sps.buildMesh();
            const mat = new B.StandardMaterial('cfMat', this.scene);
            mat.disableLighting = true;
            mat.backFaceCulling = false;
            mat.emissiveColor = B.Color3.White();
            mesh.material = mat;
            mesh.hasVertexAlpha = false;

            const colors = this.opsi.palet.confetti.map(h => hexToColor4(h));
            const halfW = this.W / PX / 2 * 1.1, top = this.H / PX / 2;
            sps.initParticles = () => {
                sps.particles.forEach(p => {
                    p.position.set((Math.random() * 2 - 1) * halfW, top + Math.random() * top * 2.2, -1 - Math.random() * 6);
                    p.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
                    p.color = colors[Math.floor(Math.random() * colors.length)];
                    p.velocity = new B.Vector3((Math.random() - 0.5) * 0.8, -(1.6 + Math.random() * 1.8), 0);
                    p.spin = new B.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 3);
                    p.sway = Math.random() * Math.PI * 2;
                });
            };
            const end = performance.now() + seconds * 1000;
            sps.updateParticle = p => {
                const dt = this.engine.getDeltaTime() / 1000;
                p.sway += dt * 2;
                p.position.x += (p.velocity.x + Math.sin(p.sway) * 0.6) * dt;
                p.position.y += p.velocity.y * dt;
                p.rotation.x += p.spin.x * dt;
                p.rotation.y += p.spin.y * dt;
                p.rotation.z += p.spin.z * dt;
                if (p.position.y < -top * 1.3 && performance.now() < end) {
                    p.position.y = top + Math.random() * top * 0.5;
                }
                return p;
            };
            sps.initParticles();
            sps.setParticles();
            this.sps = sps;
            this.confettiEnd = end + 6000;
        }

        celebrate() {
            this.confetti(7);
            this.fireworksShow(10, 350);
        }

        // ------------------------------------------------------------------
        // Loop
        // ------------------------------------------------------------------

        tick(dt) {
            this.time += dt;
            for (const r of this.rays || []) {
                r.pivot.rotation.z = r.base + Math.sin(this.time * r.speed + r.phase) * 0.35;
            }
            // Mengacak: tiap kotak berganti nama tiap 60–90 ms (interval acak per kotak)
            for (const card of this.cards) {
                if (card.state !== 'spinning') continue;
                card.swapIn -= dt;
                if (card.swapIn <= 0) {
                    card.swapIn = 0.06 + Math.random() * 0.03;
                    this.lompatNama(card);
                }
            }
            if (this.sps) {
                this.sps.setParticles();
                if (performance.now() > this.confettiEnd) { this.sps.mesh.dispose(); this.sps = null; }
            }
        }

        dispose() {
            this.clearCards();
            this.engine.stopRenderLoop();
            this.scene.dispose();
            this.engine.dispose();
        }
    }

    global.UndianScene3D = Scene3D;
})(window);
