<!-- Location view/navbar -->

<!-- Footer -->
<footer class="bg-white border-t border-gray-200 mt-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            <!-- About -->
            <div>
                <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Tentang Sistem</h3>
                <p class="text-sm text-gray-600">
                    Sistem Undian Digital ArumiForge. Transparan, adil, mudah digunakan, interaktif.
                </p>
                <span class="inline-flex items-center px-2.5 py-0.5 mt-4 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    v1.0.0
                </span>
            </div>

            <!-- Quick Links (Social Media) -->
           <div class="flex flex-col w-full">
    <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Quick Links</h3>
    <ul class="space-y-2 flex-1">
        <li>
            <a href="https://wa.me/6285607505706" target="_blank" 
               class="text-sm text-gray-600 hover:text-green-600 flex items-center px-2 py-1 rounded-lg hover:bg-green-50 transition">
                <i class="fab fa-whatsapp mr-2"></i>WhatsApp
            </a>
        </li>
        <li>
            <a href="https://instagram.com/aku.bapakmu" target="_blank" 
               class="text-sm text-gray-600 hover:text-pink-500 flex items-center px-2 py-1 rounded-lg hover:bg-pink-50 transition">
                <i class="fab fa-instagram mr-2"></i>Instagram
            </a>
        </li>
        <li>
            <a href="https://facebook.com/alfajry" target="_blank" 
               class="text-sm text-gray-600 hover:text-blue-600 flex items-center px-2 py-1 rounded-lg hover:bg-blue-50 transition">
                <i class="fab fa-facebook mr-2"></i>Facebook
            </a>
        </li>
    </ul>
</div>


            <!-- Statistics -->
           <div>
    <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-3">Statistik</h3>
    <dl class="space-y-2 text-sm text-gray-600">
        <div class="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg">
            <dt class="font-medium">Total Peserta</dt>
            <dd id="footerTotalPeserta" class="font-mono text-gray-900">....</dd>
        </div>
        <div class="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg">
            <dt class="font-medium">Total Hadiah</dt>
            <dd id="footerTotalHadiah" class="font-mono text-gray-900">....</dd>
        </div>
        <div class="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg">
            <dt class="font-medium">Pemenang</dt>
            <dd id="footerTotalPemenang" class="font-mono text-gray-900">....</dd>
        </div>
        <div class="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg">
            <dt class="font-medium">Ronde Aktif</dt>
            <dd id="footerRondeAktif" class="font-mono text-gray-900">....</dd>
        </div>
    </dl>
</div>

<!-- Quick Links -->
<div>
    <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Resources</h3>
    <ul class="space-y-2 text-sm">
        <li>
            <a href="https://github.com/arumiforge" target="_blank" class="flex items-center text-gray-600 hover:text-indigo-600 transition-colors">
                <i class="fab fa-github mr-2 text-lg"></i>GitHub Repository
            </a>
        </li>
        <li>
            <a href="https://cdnjs.com/" target="_blank" class="flex items-center text-gray-600 hover:text-indigo-600 transition-colors">
                <i class="fas fa-box-open mr-2 text-lg"></i>CDN Libraries
            </a>
        </li>
        <li>
            <a href="https://tailwindcss.com/docs" target="_blank" class="flex items-center text-gray-600 hover:text-indigo-600 transition-colors">
                <i class="fas fa-book mr-2 text-lg"></i>Tailwind Docs
            </a>
        </li>
        <li>
            <a href="https://getbootstrap.com/docs/" target="_blank" class="flex items-center text-gray-600 hover:text-indigo-600 transition-colors">
                <i class="fas fa-cube mr-2 text-lg"></i>Bootstrap Docs
            </a>
        </li>
        <li>
            <a href="https://fontawesome.com/icons" target="_blank" class="flex items-center text-gray-600 hover:text-indigo-600 transition-colors">
                <i class="fas fa-icons mr-2 text-lg"></i>Font Awesome
            </a>
        </li>
    </ul>
</div>

            <!-- Support -->
            <div>
                <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Bantuan</h3>
                <ul class="space-y-2">
                    <li>
                        <a href="#" onclick="showHelp()" class="text-sm text-gray-600 hover:text-indigo-600 flex items-center">
                            <i class="fas fa-question-circle mr-2"></i>Panduan Penggunaan
                        </a>
                    </li>
                    <li>
                        <a href="mailto:support@rucika.com" class="text-sm text-gray-600 hover:text-indigo-600 flex items-center">
                            <i class="fas fa-envelope mr-2"></i>Email Support
                        </a>
                    </li>
                    <li>
                        <a href="tel:+628123456789" class="text-sm text-gray-600 hover:text-indigo-600 flex items-center">
                            <i class="fas fa-phone mr-2"></i>+62 85607-505-706
                        </a>
                    </li>
                </ul>
            </div>
        </div>

        <!-- Bottom Bar -->
        <div class="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500">
            <p>&copy; <?= date('Y') ?> ArumiForge Studios. All rights reserved.</p>
            <div class="mt-2 sm:mt-0 flex space-x-4">
                <span><i class="fas fa-server mr-1"></i>Server Time: <span id="serverTime"></span></span>
                <span><i class="fas fa-user mr-1"></i>Session: <span id="sessionTime">00:00</span></span>
            </div>
        </div>
    </div>
</footer>

<!-- Help Modal -->
<div id="helpModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center hidden z-50">
    <div class="bg-white rounded-lg shadow-lg max-w-xl w-full p-6">
        <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-bold text-gray-900">Panduan Sistem Undian</h3>
            <button onclick="closeModal('helpModal')" class="text-gray-400 hover:text-gray-600">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="space-y-3 text-gray-600 text-sm max-h-80 overflow-y-auto">
            <p>1. Tambahkan peserta, setup hadiah, buat ronde.</p>
            <p>2. Jalankan undian, pilih hadiah dan ronde.</p>
            <p>3. Stop One/All untuk reveal pemenang.</p>
            <p>4. Gunakan modul pra-pemenang untuk preselected (opsional).</p>
        </div>
    </div>
</div>

<!-- Loading Overlay -->
<div id="loadingOverlay" class="fixed inset-0 bg-gray-900 bg-opacity-50 hidden z-50 flex items-center justify-center">
    <div class="bg-white rounded-lg p-6 flex flex-col items-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p class="mt-4 text-gray-700">Loading...</p>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    // Server Time update
    const serverTimeEl = document.getElementById('serverTime');
    function updateServerTime() {
        const now = new Date();
        serverTimeEl.textContent = now.toLocaleTimeString();
    }
    setInterval(updateServerTime, 1000);
    updateServerTime();

    // Help modal
    window.showHelp = () => document.getElementById('helpModal').classList.remove('hidden');
    window.closeModal = (id) => document.getElementById(id).classList.add('hidden');

    // Optional: fetch dynamic stats
    async function updateStats() {
        try {
            const res = await fetch('<?= base_url("api/stats") ?>');
            const data = await res.json();
            document.getElementById('footerTotalPeserta').textContent = data.totalPeserta || 0;
            document.getElementById('footerTotalHadiah').textContent = data.totalHadiah || 0;
            document.getElementById('footerTotalPemenang').textContent = data.totalPemenang || 0;
            document.getElementById('footerRondeAktif').textContent = data.rondeAktif || 0;
        } catch(e){console.error(e);}
    }
    updateStats();
});
</script>

<style>
/* Mobile friendly & estetik */
footer a { transition: all 0.2s; }
footer a:hover { transform: translateY(-2px); }
#helpModal { animation: fadeIn 0.3s ease forwards; }
#loadingOverlay { animation: fadeIn 0.2s ease forwards; }
@keyframes fadeIn { from {opacity:0} to {opacity:1} }
</style>


<?php
$mobile = $mobile ?? [
    'dashboard' => ['label' => 'Home', 'icon' => 'fas fa-tachometer-alt', 'url' => base_url('dashboard')],
    'acara' => ['label' => 'Acara', 'icon' => 'fas fa-map-marker-alt', 'url' => base_url('acara')],
    'peserta' => ['label' => 'Peserta', 'icon' => 'fas fa-users', 'url' => base_url('peserta')],
    'hadiah' => ['label' => 'Hadiah', 'icon' => 'fas fa-gift', 'url' => base_url('hadiah')],
    'undian' => ['label' => 'Undian', 'icon' => 'fas fa-play', 'url' => base_url('undian'), 'gradient' => true],
    'ronde' => ['label' => 'Ronde', 'icon' => 'fas fa-clock', 'url' => base_url('ronde')],
    'pra-pemenang' => ['label' => 'PreWin', 'icon' => 'fas fa-star', 'url' => base_url('pra-pemenang')],
    'pemenang' => ['label' => 'Pemenang', 'icon' => 'fas fa-trophy', 'url' => base_url('pemenang')],
];
$current = $current ?? '';
?>


<style>

@media (max-width: 640px) {.mobileaman{margin-top:200px}}
</style>
<div class="mobileaman"></div>



<div id="mobileNavbar" class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-inner sm:hidden z-50 overflow-x-auto whitespace-nowrap">
    <div class="flex justify-around items-center h-16 min-w-max">
        <?php foreach ($mobile as $key => $link): ?>
            <?php
            $activeClass = '';
            if (isset($link['gradient'])) {
                $activeClass = ($current == $key)
                    ? 'bg-blue-800 text-white rounded-lg px-3 py-1'  // aktif: biru tua solid
                    : 'bg-gradient-to-r from-blue-700 to-indigo-800 text-white rounded-lg px-3 py-1 hover:from-blue-600 hover:to-indigo-700'; // default: gradient
            } else {
                $activeClass = ($current == $key)
                    ? 'text-indigo-600 font-semibold bg-gray-100 rounded-lg px-2 py-1'
                    : 'text-gray-500 px-2 py-1';
            }
            ?>
            <a href="<?= $link['url'] ?>"
                class="mobile-nav-link flex flex-col items-center text-xs <?= $activeClass ?>"
                data-link="<?= $key ?>">
                <i class="<?= $link['icon'] ?> text-lg mb-1"></i>
                <span><?= $link['label'] ?></span>
            </a>
        <?php endforeach; ?>
    </div>
</div>


<script>
    document.addEventListener('DOMContentLoaded', function() {
        const current = '<?= $activePage ?? '' ?>';
        const links = document.querySelectorAll('.mobile-nav-link');

        links.forEach(link => {
            if (link.dataset.link === current) {
                link.classList.add('text-indigo-600', 'font-semibold', 'bg-gray-100', 'rounded-lg');
            } else {
                link.classList.remove('text-indigo-600', 'font-semibold', 'bg-gray-100', 'rounded-lg');
            }
        });

        // Optional: scroll horizontal di mobile jika overflow
        const mobileNavbar = document.getElementById('mobileNavbar');
        if (mobileNavbar) {
            mobileNavbar.addEventListener('wheel', function(e) {
                e.preventDefault();
                mobileNavbar.scrollLeft += e.deltaY;
            });
        }
    });
</script>

