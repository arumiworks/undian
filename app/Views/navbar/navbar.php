
<!-- Location view/navbar -->

<!-- navbar.php -->

<nav class="bg-white shadow-lg border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16 items-center">
            <!-- Logo -->
            <div class="flex items-center">
                <!-- di tempat logo (ganti sesuai view kamu) -->
<div class="w-12 h-12 flex items-center justify-center p-0 relative">
  <img
    id="logoRucika"
    src="<?= base_url('assets/logo/logo.png') ?>"
    alt="Logo Sistem Undian"
    class="logo-anim w-10 h-10 object-contain"
    loading="lazy"
    style="display:block; z-index:10;"
  />
  <!-- optional: trail clone -->
  <div id="logoTrail" class="absolute top-0 left-0 w-full h-full pointer-events-none"></div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    const logo = document.getElementById('logoRucika');

    // GSAP timeline for idle looping animation
    gsap.to(logo, {
        scale: 1.3,
        y: -8,
        rotation: 10,
        filter: "drop-shadow(0 0 10px #4f46e5)",
        duration: 2,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        transformOrigin: "50% 50%"
    });

    // create trail clone
    const trail = document.getElementById('logoTrail');
    const trailCount = 3;
    let clones = [];
    for(let i=0;i<trailCount;i++){
        let clone = logo.cloneNode(true);
        clone.style.position = "absolute";
        clone.style.top = "0";
        clone.style.left = "0";
        clone.style.opacity = 0.3 - i*0.1;
        clone.style.filter = `drop-shadow(0 0 ${6+i*4}px #4f46e5)`;
        trail.appendChild(clone);
        clones.push(clone);
    }

    // idle trail movement
    gsap.to(clones, {
        x: "+=5",
        y: "+=5",
        rotation: "+=5",
        repeat: -1,
        yoyo: true,
        duration: 2,
        stagger: 0.1,
        ease: "sine.inOut"
    });

    // click: spin 720deg + bounce + pulse
    logo.addEventListener('click', () => {
        gsap.to(logo, {
            rotation: "+=720",
            scale: 1.7,
            duration: 1,
            ease: "back.out(1.7)",
            yoyo: true,
            repeat: 1
        });
    });

    // hover: shake + pop + glow bright
    logo.addEventListener('mouseenter', () => {
        gsap.to(logo, {
            scale: 1.5,
            rotation: "+=15",
            x: "+=4",
            y: "-=4",
            filter: "drop-shadow(0 0 20px #3b82f6) drop-shadow(0 0 10px #6366f1)",
            duration: 0.2,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut"
        });
    });

    logo.addEventListener('mouseleave', () => {
        gsap.to(logo, {
            scale: 1.3,
            rotation: 10,
            x:0,
            y:0,
            filter: "drop-shadow(0 0 10px #4f46e5)",
            duration: 0.4,
            ease: "power1.out",
            clearProps: "repeat"
        });
    });
});
</script>

                <span class="ml-3 text-xl font-bold text-gray-800">ArumiForge</span>
            </div>

            <!-- Navigation Links -->
            <div class="hidden md:flex md:ml-10 md:space-x-4">
                <?php
                $links = [
                    'dashboard' => ['label' => 'Home', 'icon' => 'fas fa-tachometer-alt', 'url' => base_url('dashboard')],
                    'acara' => ['label' => 'Acara', 'icon' => 'fas fa-map-marker-alt', 'url' => base_url('acara')],
                    'peserta' => ['label' => 'Peserta', 'icon' => 'fas fa-users', 'url' => base_url('peserta')],
                    'hadiah' => ['label' => 'Hadiah', 'icon' => 'fas fa-gift', 'url' => base_url('hadiah')],
                    'ronde' => ['label' => 'Ronde', 'icon' => 'fas fa-clock', 'url' => base_url('ronde')],
                    'pra-pemenang' => ['label' => 'W', 'icon' => 'fas fa-star', 'url' => base_url('pra-pemenang')],
                    'pemenang' => ['label' => 'Win', 'icon' => 'fas fa-trophy', 'url' => base_url('pemenang')],
                    'undian' => ['label' => 'Mulai Undian', 'icon' => 'fas fa-play', 'url' => base_url('undian'), 'gradient' => true],


                ];
                $current = $activePage ?? '';
                ?>
                <?php foreach ($links as $key => $link): ?>
                    <?php if (isset($link['gradient']) && $link['gradient']): ?>
                        <a href="<?= $link['url'] ?>" class="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium hover:from-blue-800  hover:to-indigo-900">
                            <i class="<?= $link['icon'] ?> mr-2"></i><?= $link['label'] ?>
                        </a>
                    <?php else: ?>
                        <a href="<?= $link['url'] ?>" class="<?= ($current == $key) ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:text-gray-900' ?> px-3 py-2 rounded-md text-sm font-medium flex items-center">
                            <i class="<?= $link['icon'] ?> mr-2"></i>
                            <?= $link['label'] ?>
                        </a>
                    <?php endif; ?>
                <?php endforeach; ?>
            </div>

            <!-- Acara aktif -->
            <?= view('navbar/acara_switcher') ?>

            <!-- User info -->
            <div class="flex items-center space-x-4">
                <span class="text-gray-600 text-sm hidden 2xl:inline-flex">
                    <i class="fas fa-user-circle mr-1"></i>
                    <?= session()->get('nama') ?>
                </span>
                <a href="<?= base_url('logout') ?>" class="text-red-600 hover:text-red-700 text-sm font-medium">
                    <i class="fas fa-sign-out-alt mr-1"></i>Logout
                </a>
            </div>
        </div>
    </div>
</nav>