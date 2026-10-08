/*!
 * UndianScene3D — layar undian 3D berbasis Babylon.js.
 *
 * - Kamera perspektif dikalibrasi sehingga bidang z=0 tepat sebesar
 *   panggung (1 unit dunia = 100 unit panggung). Tata letak kartu dihitung
 *   dalam unit panggung (UndianStage.bestGrid) lalu dipetakan ke dunia 3D,
 *   jadi hasilnya identik di layar mana pun dengan rasio yang sama.
 * - Kartu = TransformNode berisi: bingkai bercahaya (GlowLayer), muka
 *   placeholder, muka "reel" (atlas nama yang di-scroll lewat UV — efek
 *   mesin slot), dan muka belakang berisi nama pemenang (dibuka dengan flip).
 * - Efek: latar gradien, sinar panggung, partikel bintang, ledakan partikel
 *   saat kartu terbuka, kembang api, confetti 3D (SolidParticleSystem).
 */
(function (global) {
    'use strict';

    const B = global.BABYLON;
    const PX = 100;          // unit panggung per unit dunia
    const CAM_DIST = 20;     // jarak kamera ke bidang kartu (unit dunia)
    const MAX_CANVAS = 4096; // batas resolusi canvas (performa GPU)

    const hexToColor3 = hex => B.Color3.FromHexString(normalizeHex(hex));
    const hexToColor4 = (hex, a = 1) => { const c = hexToColor3(hex); return new B.Color4(c.r, c.g, c.b, a); };

    function normalizeHex(hex) {
        hex = String(hex || '#ffffff').trim();
        if (/^#[0-9a-f]{3}$/i.test(hex)) hex = '#' + hex.slice(1).split('').map(c => c + c).join('');
        return /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#ffffff';
    }

    function roundRect(ctx, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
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
         * @param {object} opsi hasil UndianTema.opsi()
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

            this.glow = new B.GlowLayer('glow', this.scene, { mainTextureSamples: 2, blurKernelSize: 48 });
            this.glow.intensity = 0.9 * opsi.intensitas;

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
         * - Tekstur berwarna (muka kartu): emissiveColor hitam.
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
            rg.addColorStop(0, 'rgba(255,255,255,0.18)');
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
            this.disposables.pop(); // latar tidak ikut dibuang saat kartu dibangun ulang
            bg.isPickable = false;
            this.glow.addExcludedMesh(bg);

            // Sinar panggung dari atas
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

                const colors = [pal.accent, pal.accent2, pal.gold];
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
                    m.alpha = 0.35 * this.opsi.intensitas;
                    ray.material = m;
                    ray.isPickable = false;
                    this.glow.addExcludedMesh(ray);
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
                ps.color1 = hexToColor4(pal.accent2, 0.9);
                ps.color2 = hexToColor4(pal.gold, 0.7);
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
        // Kartu
        // ------------------------------------------------------------------

        /**
         * Hitung tata letak n kartu di area (unit panggung) lalu bangun kartu.
         * @param {number} n
         * @param {{x:number,y:number,width:number,height:number}} area
         */
        buildCards(n, area) {
            this.clearCards();
            n = Math.max(1, n | 0);

            const aspect = this.opsi.rasioKotak;
            const cols = this.opsi.autoKolom ? 0 : this.opsi.kolom;
            const g = UndianStage.bestGrid(n, area.width, area.height, aspect, { cols });
            const gw = g.cols * g.boxW + (g.cols - 1) * g.gap;
            const gh = g.rows * g.boxH + (g.rows - 1) * g.gap;
            const x0 = area.x + (area.width - gw) / 2;
            const y0 = area.y + (area.height - gh) / 2;
            this.layout = Object.assign({ n, area }, g);

            const pal = this.opsi.palet;
            this.cardAspect = g.boxW / g.boxH; // rasio kotak sebenarnya (bisa < rasio ideal)
            const texW = Math.min(2048, nextPow2(g.boxW * this.pxScale));
            const texH = Math.max(32, Math.round(texW / this.cardAspect));
            this.texSize = { w: texW, h: texH };

            // Bingkai bercahaya (dipakai bersama)
            const fw = 512, fh = Math.round(512 / this.cardAspect), r = Math.min(fh, fw / 3.2) * 0.22;
            const frameTex = new B.DynamicTexture('frameTex', { width: fw, height: fh }, this.scene, true);
            const fc = frameTex.getContext();
            fc.clearRect(0, 0, fw, fh);
            fc.strokeStyle = '#000000'; // warna dari emissiveColor, bentuk dari alfa
            fc.lineWidth = Math.min(fh, fw / 3.2) * 0.06;
            roundRect(fc, fc.lineWidth, fc.lineWidth, fw - fc.lineWidth * 2, fh - fc.lineWidth * 2, r);
            fc.stroke();
            frameTex.hasAlpha = true;
            frameTex.update();
            this.frameMat = this.unlitMaterial('frameMat', frameTex, { tint: pal.accent, backFaceCulling: false });
            this.disposables.push(frameTex);

            for (let i = 0; i < n; i++) {
                const row = Math.floor(i / g.cols);
                let col = i % g.cols;
                const inRow = row === g.rows - 1 ? n - row * g.cols : g.cols;
                const offset = (g.cols - inRow) / 2;
                const cx = x0 + (col + offset) * (g.boxW + g.gap) + g.boxW / 2;
                const cy = y0 + row * (g.boxH + g.gap) + g.boxH / 2;
                this.cards.push(this.createCard(i, cx, cy, g.boxW, g.boxH));
            }

            this.introCards();
            return this.layout;
        }

        createCard(i, cx, cy, bw, bh) {
            const w = bw / PX, h = bh / PX;
            const node = new B.TransformNode('card' + i, this.scene);
            node.position = this.toWorld(cx, cy);

            const frame = B.MeshBuilder.CreatePlane('frame' + i, { width: w * 1.06, height: h * 1.12, sideOrientation: B.Mesh.DOUBLESIDE }, this.scene);
            frame.parent = node;
            frame.position.z = 0.02;
            frame.material = this.frameMat;

            const phTex = this.drawPlaceholder(i + 1);
            const front = B.MeshBuilder.CreatePlane('front' + i, { width: w, height: h }, this.scene);
            front.parent = node;
            front.material = this.unlitMaterial('frontMat' + i, phTex);
            this.disposables.push(phTex);

            const reel = B.MeshBuilder.CreatePlane('reel' + i, { width: w, height: h, updatable: true }, this.scene);
            reel.parent = node;
            reel.position.z = -0.005;
            reel.setEnabled(false);

            const back = B.MeshBuilder.CreatePlane('back' + i, { width: w, height: h }, this.scene);
            back.parent = node;
            back.rotation.y = Math.PI;
            back.setEnabled(false);

            [front, reel, back].forEach(m => { this.glow.addExcludedMesh(m); m.isPickable = false; });
            frame.isPickable = false;

            return {
                index: i, slot: i + 1, node, frame, front, reel, back, w, h,
                home: node.position.clone(),
                reelOffset: Math.random() * 12, reelSpeed: 0, reelRows: 12,
                wobble: Math.random() * Math.PI * 2,
                state: 'idle',
            };
        }

        drawCardBase(ctx, w, h, colors, borderColor) {
            ctx.clearRect(0, 0, w, h);
            const r = Math.min(h, w / 3.2) * 0.2;
            const g = ctx.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, colors[0]);
            g.addColorStop(1, colors[1] || colors[0]);
            roundRect(ctx, 2, 2, w - 4, h - 4, r);
            ctx.fillStyle = g;
            ctx.fill();
            // kilap kaca di separuh atas
            const s = ctx.createLinearGradient(0, 0, 0, h * 0.55);
            s.addColorStop(0, 'rgba(255,255,255,0.35)');
            s.addColorStop(1, 'rgba(255,255,255,0)');
            roundRect(ctx, 2, 2, w - 4, h * 0.55, r);
            ctx.fillStyle = s;
            ctx.fill();
            if (borderColor) {
                ctx.lineWidth = Math.max(2, h * 0.025);
                ctx.strokeStyle = borderColor;
                roundRect(ctx, 2, 2, w - 4, h - 4, r);
                ctx.stroke();
            }
        }

        drawBadge(ctx, slot, w, h, bg, fg) {
            const u = Math.min(h, w / 3.2);
            const bs = u * 0.26;
            ctx.fillStyle = bg;
            roundRect(ctx, u * 0.06, u * 0.08, bs * 1.35, bs, bs * 0.3);
            ctx.fill();
            ctx.fillStyle = fg;
            fitText(ctx, String(slot), u * 0.06 + bs * 0.675, u * 0.08 + bs / 2, bs * 1.2, bs * 0.7, 'Montserrat', 800);
        }

        drawPlaceholder(slot) {
            const { w, h } = this.texSize;
            const t = new B.DynamicTexture('ph' + slot, { width: w, height: h }, this.scene, true);
            const c = t.getContext();
            const pal = this.opsi.palet;
            this.drawCardBase(c, w, h, pal.card, null);
            c.globalAlpha = 0.35;
            c.fillStyle = pal.cardText;
            fitText(c, this.opsi.placeholder || '?', w / 2, h / 2, w * 0.8, Math.min(h, w / 3.2) * 0.62, this.opsi.fontNama, 800);
            c.globalAlpha = 1;
            this.drawBadge(c, slot, w, h, pal.accent, '#ffffff');
            t.hasAlpha = true;
            t.update();
            return t;
        }

        drawWinner(card, winner) {
            const { w, h } = this.texSize;
            const t = new B.DynamicTexture('win' + card.index, { width: w, height: h }, this.scene, true);
            const c = t.getContext();
            const pal = this.opsi.palet;
            this.drawCardBase(c, w, h, pal.winner, pal.gold);
            c.fillStyle = pal.winnerText;
            const main = String(winner.display || winner.nama || '');
            const sub = winner.sub || '';
            // Area teks di kanan badge nomor agar tidak bertumpuk
            const u = Math.min(h, w / 3.2);
            const left = u * 0.06 + u * 0.26 * 1.35 + u * 0.06;
            const cx = (left + (w - left * 0.6)) / 2;
            const maxW = w - left - left * 0.6;
            if (sub) {
                fitText(c, main, cx, h * 0.44, maxW, h * 0.36, this.opsi.fontNama, 800);
                c.globalAlpha = 0.75;
                fitText(c, sub, cx, h * 0.77, maxW * 0.85, Math.min(h * 0.15, u * 0.2), 'Inter', 600);
                c.globalAlpha = 1;
            } else {
                fitText(c, main, cx, h * 0.52, maxW, h * 0.42, this.opsi.fontNama, 800);
            }
            this.drawBadge(c, winner.urutan || card.slot, w, h, pal.winnerText, pal.winner[0]);
            t.hasAlpha = true;
            t.update();
            this.disposables.push(t);
            return t;
        }

        /** Atlas nama acak untuk reel (beberapa atlas agar bervariasi). */
        buildReelAtlases(names) {
            (this.atlasMats || []).forEach(m => { m.emissiveTexture && m.emissiveTexture.dispose(); m.dispose(); });
            this.atlasMats = [];
            if (!names || !names.length) names = ['???'];

            const w = Math.min(1024, this.texSize.w);
            const rowH = Math.round(w / this.cardAspect);
            const rows = Math.max(4, Math.min(16, Math.floor(4096 / rowH)));
            const pal = this.opsi.palet;
            const atlasCount = Math.min(4, Math.max(1, Math.ceil(names.length / rows)));

            for (let a = 0; a < atlasCount; a++) {
                const t = new B.DynamicTexture('atlas' + a, { width: w, height: rowH * rows }, this.scene, true);
                t.wrapV = B.Texture.WRAP_ADDRESSMODE;
                const c = t.getContext();
                for (let r = 0; r < rows; r++) {
                    const name = names[(a * rows + r) % names.length];
                    c.save();
                    c.translate(0, r * rowH);
                    this.drawCardBase(c, w, rowH, pal.card, null);
                    c.fillStyle = pal.cardText;
                    fitText(c, String(name), w / 2, rowH / 2, w * 0.7, rowH * 0.36, this.opsi.fontNama, 800);
                    c.restore();
                }
                t.hasAlpha = true;
                t.update();
                const m = this.unlitMaterial('atlasMat' + a, t);
                this.atlasMats.push(m);
            }
            this.reelRows = rows;
            this.cards.forEach((card, i) => {
                card.reel.material = this.atlasMats[i % this.atlasMats.length];
                card.reelRows = rows;
                this.updateReelUV(card);
            });
        }

        updateReelUV(card) {
            const n = card.reelRows;
            const o = card.reelOffset % n;
            const top = 1 - o / n;
            const bottom = top - 1 / n;
            // Urutan verteks CreatePlane: kiri-bawah, kanan-bawah, kanan-atas, kiri-atas
            card.reel.updateVerticesData(B.VertexBuffer.UVKind, [0, bottom, 1, bottom, 1, top, 0, top]);
        }

        introCards() {
            const gsap = global.gsap;
            this.cards.forEach((card, i) => {
                const n = card.node;
                n.position.z = 6;
                n.rotation.x = -1.2;
                n.scaling.setAll(0.4);
                if (gsap) {
                    const d = i * 0.04;
                    gsap.to(n.position, { z: 0, duration: 0.9, delay: d, ease: 'back.out(1.4)' });
                    gsap.to(n.rotation, { x: 0, duration: 0.9, delay: d, ease: 'power3.out' });
                    gsap.to(n.scaling, { x: 1, y: 1, z: 1, duration: 0.9, delay: d, ease: 'back.out(1.6)' });
                } else {
                    n.position.z = 0; n.rotation.x = 0; n.scaling.setAll(1);
                }
            });
        }

        // ------------------------------------------------------------------
        // Alur: putar → buka
        // ------------------------------------------------------------------

        spinAll(names) {
            this.buildReelAtlases(names);
            const gsap = global.gsap;
            this.cards.forEach((card, i) => {
                if (card.state === 'revealed') return;
                card.state = 'spinning';
                card.front.setEnabled(false);
                card.reel.setEnabled(true);
                card.reelSpeed = 0;
                const target = 9 + Math.random() * 5; // baris per detik
                if (gsap) gsap.to(card, { reelSpeed: target, duration: 0.6, delay: i * 0.03, ease: 'power2.in' });
                else card.reelSpeed = target;
            });
        }

        /**
         * Buka satu kartu: reel melambat → kartu terbang mendekat & flip.
         * @returns {Promise<void>}
         */
        reveal(index, winner, opts = {}) {
            const card = this.cards[index];
            if (!card || card.state === 'revealed') return Promise.resolve();
            const gsap = global.gsap;
            card.back.material = this.unlitMaterial('backMat' + index, this.drawWinner(card, winner));
            card.back.setEnabled(true);
            card.state = 'revealing';

            const slow = opts.fast ? 0.35 : 0.9;
            return new Promise(resolve => {
                if (!gsap) {
                    card.reel.setEnabled(false);
                    card.node.rotation.y = Math.PI;
                    card.state = 'revealed';
                    this.burst(card);
                    resolve();
                    return;
                }
                const tl = gsap.timeline({ onComplete: () => { card.state = 'revealed'; resolve(); } });
                tl.to(card, { reelSpeed: 0, duration: slow, ease: 'power3.out' })
                  .to(card.node.position, { z: -1.6, duration: 0.35, ease: 'power2.out' }, '>-0.1')
                  .to(card.node.rotation, { y: Math.PI, duration: 0.7, ease: 'back.inOut(1.3)' }, '<')
                  .add(() => { card.reel.setEnabled(false); card.front.setEnabled(false); this.burst(card); opts.onFlip && opts.onFlip(); }, '-=0.35')
                  .to(card.node.position, { z: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
                  .fromTo(card.node.scaling, { x: 1.12, y: 1.12 }, { x: 1, y: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' }, '<');
                this.frameMat.emissiveColor = hexToColor3(this.opsi.palet.gold);
            });
        }

        resetCards() {
            const gsap = global.gsap;
            this.cards.forEach(card => {
                gsap && gsap.killTweensOf([card, card.node.position, card.node.rotation, card.node.scaling]);
                card.reelSpeed = 0;
                card.state = 'idle';
                card.reel.setEnabled(false);
                card.back.setEnabled(false);
                card.front.setEnabled(true);
                card.node.rotation.set(0, 0, 0);
                card.node.position.copyFrom(card.home);
                card.node.scaling.setAll(1);
            });
            this.frameMat && (this.frameMat.emissiveColor = hexToColor3(this.opsi.palet.accent));
        }

        clearCards() {
            this.cards.forEach(c => c.node.dispose(false, true));
            this.cards = [];
            this.disposables.forEach(d => { try { d.dispose(); } catch (e) { /* sudah dibuang */ } });
            this.disposables = [];
            (this.atlasMats || []).forEach(m => { m.emissiveTexture && m.emissiveTexture.dispose(); m.dispose(); });
            this.atlasMats = [];
        }

        // ------------------------------------------------------------------
        // Efek
        // ------------------------------------------------------------------

        burst(card) {
            if (this.opsi.efek === 'none') return;
            const pal = this.opsi.palet;
            const ps = new B.ParticleSystem('burst', 260, this.scene);
            ps.particleTexture = this.sparkleTex;
            ps.emitter = card.node.position.add(new B.Vector3(0, 0, -0.3));
            ps.createBoxEmitter(new B.Vector3(-1, -0.6, -0.5), new B.Vector3(1, 1, 0.5), new B.Vector3(-card.w / 2, -card.h / 2, 0), new B.Vector3(card.w / 2, card.h / 2, 0));
            ps.color1 = hexToColor4(pal.gold);
            ps.color2 = hexToColor4(pal.accent2);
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
            const colors = pal.confetti;
            const ps = new B.ParticleSystem('fw', 600, this.scene);
            ps.particleTexture = this.sparkleTex;
            ps.emitter = this.toWorld(x, y, 2);
            ps.createSphereEmitter(0.1, 0);
            const c = colors[Math.floor(Math.random() * colors.length)];
            ps.color1 = hexToColor4(c);
            ps.color2 = hexToColor4(pal.gold);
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
            this.glow.addExcludedMesh(mesh);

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
            for (const card of this.cards) {
                if (card.reelSpeed > 0.001 && card.reel.isEnabled()) {
                    card.reelOffset += card.reelSpeed * dt;
                    this.updateReelUV(card);
                }
                if (card.state === 'spinning') {
                    card.wobble += dt * 3;
                    card.node.rotation.x = Math.sin(card.wobble) * 0.06;
                    card.node.rotation.y = Math.cos(card.wobble * 0.7) * 0.05;
                } else if (card.state === 'revealed') {
                    card.wobble += dt;
                    card.node.position.z = Math.sin(card.wobble * 1.3) * 0.08;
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
