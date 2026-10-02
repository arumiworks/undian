<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Sistem Undian Rucika - Aplikasi undian digital untuk event">
    <meta name="author" content="Rucika">
    <title>Sistem Undian Rucika</title>

    <!-- CSS Libraries -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Bebas+Neue&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <style>
        :root {
            --light-blue: #60A5FA;   /* biru muda */
            --dark-blue:  #1E40AF;   /* biru tua */
            --accent-blue: #2563EB;  /* aksen */
            --nav-start:  #1E40AF;
            --nav-end:    #3B82F6;
        }

        html, body { height: 100%; }
        body { 
            font-family: 'Inter', system-ui, sans-serif; 
            background: #f3f4f6;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
            min-height: 100vh;
        }

        /* Navbar */
        .navbar-gradient {
            background: linear-gradient(90deg, var(--nav-start) 0%, var(--nav-end) 100%);
            box-shadow: 0 6px 18px rgba(2,6,23,0.12);
        }

        .nav-link-active {
            background: rgba(255,255,255,0.12);
            backdrop-filter: blur(6px);
            border-radius: 0.5rem;
            font-weight: 600;
        }

        /* Dropdown menu */
        .dropdown-menu {
            display: none;
            position: absolute;
            right: 0;
            margin-top: 0.5rem;
            background: white;
            border-radius: 0.75rem;
            box-shadow: 0 10px 25px rgba(30, 64, 175, 0.12);
            z-index: 50;
            border: 1px solid #e6eefc;
            min-width: 12rem;
        }
        .dropdown-menu.show { display: block; animation: slideDown 0.18s ease-out; }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }

        /* Notification badge */
        .notification-badge {
            position: absolute;
            top: -6px;
            right: -6px;
            background: #ef4444;
            color: white;
            border-radius: 9999px;
            min-width: 18px;
            height: 18px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0 4px;
            font-size: 10px;
            font-weight: 700;
            line-height: 1;
        }

        /* Mobile menu (hidden on desktop) */
        #mobileMenu { display: none; }
        #mobileMenu.active { display: block; }

        /* Primary button (Mulai Undian) - ensure single-line text */
        .btn-primary {
            background: linear-gradient(90deg, var(--light-blue) 0%, var(--dark-blue) 100%);
            box-shadow: 0 8px 20px rgba(37, 99, 235, 0.18);
            transition: transform 0.18s ease, box-shadow 0.18s ease;
            white-space: nowrap; /* penting: mencegah wrap teks */
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(37,99,235,0.22); }

        /* subtle shine for play button */
        .btn-play { position: relative; overflow: hidden; }
        .btn-play::before {
            content: '';
            position: absolute;
            top: -60%;
            left: -60%;
            width: 220%;
            height: 220%;
            background: linear-gradient(120deg, rgba(255,255,255,0.18), rgba(255,255,255,0));
            transform: rotate(25deg);
            opacity: 0;
            transition: opacity 0.35s ease;
        }
        .btn-play:hover::before { opacity: 1; }

        /* small helpers */
        .icon-sm { width: 1.75rem; height: 1.75rem; display:inline-flex; align-items:center; justify-content:center; }
    </style>
</head>
<body>
    <!-- Main Navigation -->
    <nav class="navbar-gradient shadow-lg">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <!-- Left Section -->
                <div class="flex items-center">
                    <!-- Logo -->
                    <a href="#" class="flex items-center text-white">
                        <div class="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                            <i class="fas fa-dice text-white text-xl"></i>
                        </div>
                        <span class="ml-3 text-xl font-bold hidden sm:inline">Sistem Undian</span>
                    </a>

                    <!-- Desktop Navigation -->
                    <div class="hidden md:flex md:ml-8 md:space-x-2">
                        <a href="#" class="nav-link-active px-3 py-2 rounded-md text-sm text-white flex items-center">
                            <i class="fas fa-home mr-2 text-sm"></i> Dashboard
                        </a>
                        <a href="#" class="px-3 py-2 rounded-md text-sm text-white/90 hover:bg-white/10 flex items-center">
                            <i class="fas fa-users mr-2 text-sm"></i> Peserta
                        </a>
                        <a href="#" class="px-3 py-2 rounded-md text-sm text-white/90 hover:bg-white/10 flex items-center">
                            <i class="fas fa-gift mr-2 text-sm"></i> Hadiah
                        </a>
                        <a href="#" class="px-3 py-2 rounded-md text-sm text-white/90 hover:bg-white/10 flex items-center">
                            <i class="fas fa-sync mr-2 text-sm"></i> Ronde
                        </a>
                        <a href="#" class="px-3 py-2 rounded-md text-sm text-white/90 hover:bg-white/10 flex items-center">
                            <i class="fas fa-star mr-2 text-sm"></i> Preselected
                        </a>
                        <a href="#" class="px-3 py-2 rounded-md text-sm text-white/90 hover:bg-white/10 flex items-center">
                            <i class="fas fa-trophy mr-2 text-sm"></i> Pemenang
                        </a>
                    </div>
                </div>

                <!-- Right Section -->
                <div class="flex items-center space-x-3">
                    <!-- Quick Actions - Tombol Mulai Undian (single line) -->
                    <div class="hidden sm:flex items-center ml-2">
                        <a href="#" role="button" aria-label="Mulai undian" class="btn-primary btn-play text-white px-4 py-2.5 rounded-lg inline-flex items-center font-semibold border border-transparent">
                            <i class="fas fa-play mr-2"></i>
                            <span class="label">Mulai Undian</span>
                        </a>
                    </div>

                    <!-- Notifications -->
                    <div class="relative">
                        <button id="notifBtn" aria-haspopup="true" aria-expanded="false" class="text-white/90 hover:text-white p-2 relative focus:outline-none">
                            <i class="fas fa-bell text-xl"></i>
                            <span class="notification-badge" aria-hidden="true">3</span>
                            <span class="sr-only">3 notifikasi</span>
                        </button>
                        <div id="notificationDropdown" class="dropdown-menu w-80" role="menu" aria-label="Notifikasi">
                            <div class="p-4 border-b">
                                <h3 class="font-semibold text-gray-800">Notifikasi</h3>
                            </div>
                            <div class="max-h-64 overflow-y-auto">
                                <div class="px-4 py-3 hover:bg-gray-50 border-b">
                                    <p class="text-sm text-gray-800">Undian telah dimulai</p>
                                    <p class="text-xs text-gray-500 mt-1">5 menit yang lalu</p>
                                </div>
                                <div class="px-4 py-3 hover:bg-gray-50 border-b">
                                    <p class="text-sm text-gray-800">Peserta baru telah ditambahkan</p>
                                    <p class="text-xs text-gray-500 mt-1">1 jam yang lalu</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- User Menu -->
                    <div class="relative">
                        <button id="userBtn" aria-haspopup="true" aria-expanded="false" class="flex items-center text-white hover:text-white/90 focus:outline-none">
                            <div class="w-8 h-8 bg-white/20 backdrop-blur rounded-full flex items-center justify-center mr-2">
                                <i class="fas fa-user text-sm"></i>
                            </div>
                            <span class="hidden sm:block text-sm font-medium">Admin Rucika</span>
                            <i class="fas fa-chevron-down ml-2 text-xs"></i>
                        </button>

                        <div id="userDropdown" class="dropdown-menu w-48" role="menu" aria-label="Menu pengguna">
                            <div class="px-4 py-3 border-b">
                                <p class="text-sm font-medium text-gray-800">Admin Rucika</p>
                                <p class="text-xs text-gray-500">admin@rucika.com</p>
                            </div>
                            <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50">
                                <i class="fas fa-user-cog mr-2 text-blue-500"></i> Profil
                            </a>
                            <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50">
                                <i class="fas fa-cog mr-2 text-blue-500"></i> Pengaturan
                            </a>
                            <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50">
                                <i class="fas fa-history mr-2 text-blue-500"></i> Audit Log
                            </a>
                            <div class="border-t">
                                <a href="#" class="block px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                                    <i class="fas fa-sign-out-alt mr-2"></i> Logout
                                </a>
                            </div>
                        </div>
                    </div>

                    <!-- Mobile Menu Toggle -->
                    <button id="mobileToggle" aria-expanded="false" class="md:hidden text-white p-2 focus:outline-none">
                        <i class="fas fa-bars text-xl"></i>
                    </button>
                </div>
            </div>
        </div>

        <!-- Mobile Menu Content -->
        <div id="mobileMenu" class="md:hidden bg-gradient-to-r from-[var(--nav-start)] to-[var(--nav-end)] px-4 py-3">
            <div class="space-y-2">
                <a href="#" class="block px-3 py-2 rounded-md text-sm text-white font-medium">Dashboard</a>
                <a href="#" class="block px-3 py-2 rounded-md text-sm text-white/90">Peserta</a>
                <a href="#" class="block px-3 py-2 rounded-md text-sm text-white/90">Hadiah</a>
                <a href="#" class="block px-3 py-2 rounded-md text-sm text-white/90">Ronde</a>
                <a href="#" class="block px-3 py-2 rounded-md text-sm text-white/90">Preselected</a>
                <a href="#" class="block px-3 py-2 rounded-md text-sm text-white/90">Pemenang</a>
                <div class="pt-2">
                    <a href="#" class="btn-primary btn-play text-white px-4 py-2.5 rounded-lg inline-flex items-center font-semibold">
                        <i class="fas fa-play mr-2"></i>
                        <span class="label">Mulai Undian</span>
                    </a>
                </div>
            </div>
        </div>
    </nav>

    <script>
        // Toggle helpers
        const notifBtn = document.getElementById('notifBtn');
        const userBtn = document.getElementById('userBtn');
        const notifDropdown = document.getElementById('notificationDropdown');
        const userDropdown = document.getElementById('userDropdown');
        const mobileToggle = document.getElementById('mobileToggle');
        const mobileMenu = document.getElementById('mobileMenu');

        function toggle(el, expandedSetter) {
            const isShown = el.classList.toggle('show');
            if (expandedSetter) expandedSetter(isShown);
        }

        notifBtn && notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggle(notifDropdown, (v) => notifBtn.setAttribute('aria-expanded', v));
            userDropdown.classList.remove('show');
            userBtn && userBtn.setAttribute('aria-expanded', 'false');
        });

        userBtn && userBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggle(userDropdown, (v) => userBtn.setAttribute('aria-expanded', v));
            notifDropdown.classList.remove('show');
            notifBtn && notifBtn.setAttribute('aria-expanded', 'false');
        });

        mobileToggle && mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            mobileMenu.classList.toggle('active');
            const expanded = mobileMenu.classList.contains('active');
            mobileToggle.setAttribute('aria-expanded', expanded);
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#notificationDropdown') && !e.target.closest('#notifBtn')) {
                notifDropdown.classList.remove('show');
                notifBtn && notifBtn.setAttribute('aria-expanded', 'false');
            }
            if (!e.target.closest('#userDropdown') && !e.target.closest('#userBtn')) {
                userDropdown.classList.remove('show');
                userBtn && userBtn.setAttribute('aria-expanded', 'false');
            }
            // keep mobile menu closing when clicking outside on small screens
            if (!e.target.closest('#mobileMenu') && !e.target.closest('#mobileToggle')) {
                mobileMenu.classList.remove('active');
                mobileToggle && mobileToggle.setAttribute('aria-expanded', 'false');
            }
        });

        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                notifDropdown.classList.remove('show');
                userDropdown.classList.remove('show');
                mobileMenu.classList.remove('active');
            }
        });
    </script>
