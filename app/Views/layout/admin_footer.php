</main>
    
    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
                <!-- About -->
                <div>
                    <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                        Tentang Sistem
                    </h3>
                    <p class="text-sm text-gray-600">
                        Sistem Undian Digital untuk event Rucika. Transparan, adil, dan mudah digunakan.
                    </p>
                    <div class="mt-4">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            v1.0.0
                        </span>
                    </div>
                </div>
                
                <!-- Quick Links -->
                <div>
                    <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                        Quick Links
                    </h3>
                    <ul class="space-y-2">
                        <li>
                            <a href="<?= base_url('dashboard') ?>" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-home mr-2"></i>Dashboard
                            </a>
                        </li>
                        <li>
                            <a href="<?= base_url('undian') ?>" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-play mr-2"></i>Mulai Undian
                            </a>
                        </li>
                        <li>
                            <a href="<?= base_url('pemenang') ?>" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-trophy mr-2"></i>Daftar Pemenang
                            </a>
                        </li>
                        <li>
                            <a href="<?= base_url('audit') ?>" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-history mr-2"></i>Audit Log
                            </a>
                        </li>
                    </ul>
                </div>
                
                <!-- Statistics -->
                <div>
                    <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                        Statistik
                    </h3>
                    <dl class="space-y-2">
                        <div class="flex justify-between">
                            <dt class="text-sm text-gray-600">Total Peserta:</dt>
                            <dd class="text-sm font-medium text-gray-900" id="footerTotalPeserta">-</dd>
                        </div>
                        <div class="flex justify-between">
                            <dt class="text-sm text-gray-600">Total Hadiah:</dt>
                            <dd class="text-sm font-medium text-gray-900" id="footerTotalHadiah">-</dd>
                        </div>
                        <div class="flex justify-between">
                            <dt class="text-sm text-gray-600">Pemenang:</dt>
                            <dd class="text-sm font-medium text-gray-900" id="footerTotalPemenang">-</dd>
                        </div>
                        <div class="flex justify-between">
                            <dt class="text-sm text-gray-600">Ronde Aktif:</dt>
                            <dd class="text-sm font-medium text-gray-900" id="footerRondeAktif">-</dd>
                        </div>
                    </dl>
                </div>
                
                <!-- Support -->
                <div>
                    <h3 class="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                        Bantuan
                    </h3>
                    <ul class="space-y-2">
                        <li>
                            <a href="#" onclick="showHelp()" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-question-circle mr-2"></i>Panduan Penggunaan
                            </a>
                        </li>
                        <li>
                            <a href="#" onclick="showShortcuts()" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-keyboard mr-2"></i>Keyboard Shortcuts
                            </a>
                        </li>
                        <li>
                            <a href="mailto:support@rucika.com" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-envelope mr-2"></i>support@rucika.com
                            </a>
                        </li>
                        <li>
                            <a href="tel:+628123456789" class="text-sm text-gray-600 hover:text-indigo-600">
                                <i class="fas fa-phone mr-2"></i>+62 812-3456-789
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
            
            <!-- Bottom Bar -->
            <div class="mt-8 pt-8 border-t border-gray-200">
                <div class="flex flex-col sm:flex-row justify-between items-center">
                    <p class="text-sm text-gray-500">
                        &copy; <?= date('Y') ?> Rucika. All rights reserved.
                    </p>
                    <div class="mt-4 sm:mt-0 flex space-x-6">
                        <span class="text-sm text-gray-500">
                            <i class="fas fa-server mr-1"></i>
                            Server Time: <span id="serverTime"><?= date('H:i:s') ?></span>
                        </span>
                        <span class="text-sm text-gray-500">
                            <i class="fas fa-user mr-1"></i>
                            Session: <span id="sessionTime">00:00</span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </footer>
    
    <!-- Help Modal -->
    <div id="helpModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-[100]">
        <div class="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-lg bg-white">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-xl font-bold text-gray-900">Panduan Penggunaan</h3>
                <button onclick="closeModal('helpModal')" class="text-gray-400 hover:text-gray-600">
                    <i class="fas fa-times text-xl"></i>
                </button>
            </div>
            <div class="space-y-4 max-h-96 overflow-y-auto">
                <div class="border-l-4 border-indigo-500 pl-4">
                    <h4 class="font-semibold text-gray-800 mb-1">1. Persiapan Undian</h4>
                    <p class="text-sm text-gray-600">Tambahkan peserta, setup hadiah, dan buat ronde undian.</p>
                </div>
                <div class="border-l-4 border-purple-500 pl-4">
                    <h4 class="font-semibold text-gray-800 mb-1">2. Atur Preselected (Opsional)</h4>
                    <p class="text-sm text-gray-600">Tentukan pemenang tertentu di menu Pra-Pemenang (rahasia).</p>
                </div>
                <div class="border-l-4 border-green-500 pl-4">
                    <h4 class="font-semibold text-gray-800 mb-1">3. Jalankan Undian</h4>
                    <p class="text-sm text-gray-600">Pilih hadiah dan ronde, klik Start untuk memulai animasi.</p>
                </div>
                <div class="border-l-4 border-yellow-500 pl-4">
                    <h4 class="font-semibold text-gray-800 mb-1">4. Stop & Reveal</h4>
                    <p class="text-sm text-gray-600">Stop One: reveal satu per satu. Stop All: reveal sekaligus.</p>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Shortcuts Modal -->
    <div id="shortcutsModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-[100]">
        <div class="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-lg bg-white">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-xl font-bold text-gray-900">Keyboard Shortcuts</h3>
                <button onclick="closeModal('shortcutsModal')" class="text-gray-400 hover:text-gray-600">
                    <i class="fas fa-times text-xl"></i>
                </button>
            </div>
            <div class="space-y-2">
                <div class="flex justify-between items-center py-2 border-b">
                    <span class="text-sm text-gray-600">Dashboard</span>
                    <kbd class="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">Alt + D</kbd>
                </div>
                <div class="flex justify-between items-center py-2 border-b">
                    <span class="text-sm text-gray-600">Mulai Undian</span>
                    <kbd class="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">Alt + U</kbd>
                </div>
                <div class="flex justify-between items-center py-2 border-b">
                    <span class="text-sm text-gray-600">Tambah Peserta</span>
                    <kbd class="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">Alt + P</kbd>
                </div>
                <div class="flex justify-between items-center py-2 border-b">
                    <span class="text-sm text-gray-600">Tambah Hadiah</span>
                    <kbd class="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">Alt + H</kbd>
                </div>
                <div class="flex justify-between items-center py-2 border-b">
                    <span class="text-sm text-gray-600">Search</span>
                    <kbd class="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">Ctrl + K</kbd>
                </div>
                <div class="flex justify-between items-center py-2">
                    <span class="text-sm text-gray-600">Logout</span>
                    <kbd class="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">Alt + L</kbd>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Loading Overlay -->
    <div id="loadingOverlay" class="fixed inset-0 bg-gray-900 bg-opacity-50 hidden z-[200] flex items-center justify-center">
        <div class="bg-white rounded-lg p-6 flex flex-col items-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p class="mt-4 text-gray-700">Loading...</p>
        </div>
    </div>
    
    <!-- JavaScript Libraries -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    
    <!-- Base JavaScript -->
    <script>
        // Global Variables
        let sessionStartTime = Date.now();
        let dropdownsOpen = {};
        
        // Toggle Functions
        function toggleNotifications() {
            toggleDropdown('notificationDropdown');
        }
        
        function toggleUserMenu() {
            toggleDropdown('userDropdown');
        }
        
        function toggleMobileMenu() {
            const menu = document.getElementById('mobileMenu');
            menu.classList.toggle('active');
        }
        
        function toggleDropdown(id) {
            const dropdown = document.getElementById(id);
            const isOpen = dropdown.classList.contains('show');
            
            // Close all dropdowns
            document.querySelectorAll('.dropdown-menu').forEach(d => {
                d.classList.remove('show');
            });
            
            // Toggle current dropdown
            if (!isOpen) {
                dropdown.classList.add('show');
            }
        }
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('[onclick*="toggle"]')) {
                document.querySelectorAll('.dropdown-menu').forEach(d => {
                    d.classList.remove('show');
                });
            }
        });
        
        // Alert Functions
        function closeAlert(id) {
            const alert = document.getElementById(id);
            if (alert) {
                alert.style.transition = 'opacity 0.3s';
                alert.style.opacity = '0';
                setTimeout(() => alert.remove(), 300);
            }
        }
        
        // Auto close alerts after 5 seconds
        setTimeout(() => {
            ['alertSuccess', 'alertError', 'alertWarning', 'alertInfo'].forEach(id => {
                closeAlert(id);
            });
        }, 5000);
        
        // Modal Functions
        function showHelp() {
            document.getElementById('helpModal').classList.remove('hidden');
        }
        
        function showShortcuts() {
            document.getElementById('shortcutsModal').classList.remove('hidden');
        }
        
        function closeModal(id) {
            document.getElementById(id).classList.add('hidden');
        }
        
        // Loading Functions
        function showLoading() {
            document.getElementById('loadingOverlay').classList.remove('hidden');
        }
        
        function hideLoading() {
            document.getElementById('loadingOverlay').classList.add('hidden');
        }
        
        // Update Clock
        function updateClock() {
            const now = new Date();
            document.getElementById('serverTime').textContent = 
                now.toTimeString().split(' ')[0];
            
            // Update session time
            const sessionTime = Math.floor((Date.now() - sessionStartTime) / 1000);
            const hours = Math.floor(sessionTime / 3600);
            const minutes = Math.floor((sessionTime % 3600) / 60);
            document.getElementById('sessionTime').textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
        
        setInterval(updateClock, 1000);
        
        // Load Statistics
        function loadFooterStats() {
            fetch('<?= base_url('api/statistics') ?>', {
                headers: {'X-Requested-With': 'XMLHttpRequest'}
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    document.getElementById('footerTotalPeserta').textContent = data.total_peserta || '-';
                    document.getElementById('footerTotalHadiah').textContent = data.total_hadiah || '-';
                    document.getElementById('footerTotalPemenang').textContent = data.total_pemenang || '-';
                    document.getElementById('footerRondeAktif').textContent = data.ronde_aktif || '-';
                }
            })
            .catch(error => console.log('Stats load error:', error));
        }
        
        // Load stats on page load
        document.addEventListener('DOMContentLoaded', loadFooterStats);
        
        // Keyboard Shortcuts
        document.addEventListener('keydown', function(e) {
            if (e.altKey) {
                switch(e.key) {
                    case 'd': // Dashboard
                        e.preventDefault();
                        window.location.href = '<?= base_url('dashboard') ?>';
                        break;
                    case 'u': // Undian
                        e.preventDefault();
                        window.location.href = '<?= base_url('undian') ?>';
                        break;
                    case 'p': // Peserta
                        e.preventDefault();
                        window.location.href = '<?= base_url('peserta/tambah') ?>';
                        break;
                    case 'h': // Hadiah
                        e.preventDefault();
                        window.location.href = '<?= base_url('hadiah/tambah') ?>';
                        break;
                    case 'l': // Logout
                        e.preventDefault();
                        if (confirm('Apakah Anda yakin ingin logout?')) {
                            window.location.href = '<?= base_url('logout') ?>';
                        }
                        break;
                }
            }
            
            // Ctrl+K for search focus
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.querySelector('input[type="search"], input[name="search"]');
                if (searchInput) {
                    searchInput.focus();
                }
            }
        });
        
        // Session Timeout Warning
        let warningShown = false;
        setInterval(() => {
            const sessionTime = Math.floor((Date.now() - sessionStartTime) / 1000);
            if (sessionTime > 1500 && !warningShown) { // 25 minutes
                warningShown = true;
                Swal.fire({
                    title: 'Sesi Akan Berakhir',
                    text: 'Sesi Anda akan berakhir dalam 5 menit. Lanjutkan?',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Lanjutkan',
                    cancelButtonText: 'Logout'
                }).then((result) => {
                    if (result.isConfirmed) {
                        // Refresh session
                        fetch('<?= base_url('api/refresh-session') ?>', {
                            method: 'POST',
                            headers: {'X-Requested-With': 'XMLHttpRequest'}
                        });
                        sessionStartTime = Date.now();
                        warningShown = false;
                    } else {
                        window.location.href = '<?= base_url('logout') ?>';
                    }
                });
            }
        }, 60000); // Check every minute
    </script>
    
    <!-- Custom JavaScript -->
    <script src="<?= base_url('assets/js/undian.js') ?>"></script>
    
    <!-- Additional JavaScript from views -->
    <?php if(isset($js)): ?>
        <?php foreach($js as $script): ?>
            <script src="<?= $script ?>"></script>
        <?php endforeach; ?>
    <?php endif; ?>
</body>
</html>