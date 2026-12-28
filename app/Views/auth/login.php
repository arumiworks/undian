<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Masuk - Sistem Undian</title>
    <?= view('layout/head_assets') ?>
</head>
<!-- Tata letak login Midone "Enigma": panel ilustrasi (kolom sendiri, bukan lapisan fixed —
     sehingga tidak pernah menabrak formulir di lebar layar mana pun) + formulir. -->
<body class="min-h-screen bg-linear-to-b from-theme-1 to-theme-2 xl:bg-white xl:bg-none">
    <div class="grid min-h-screen grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <!-- Panel kiri (desktop) -->
        <div class="hidden overflow-hidden rounded-r-[2.5rem] bg-linear-to-b from-theme-1 to-theme-2 xl:flex">
            <div class="flex w-full flex-col justify-center px-12 py-10 text-white 2xl:px-20">
                <div class="flex items-center gap-3">
                    <img src="<?= base_url('assets/logo/logo.svg') ?>" alt="" class="h-10 w-10 rounded-lg bg-white/90 object-contain p-1.5">
                    <span class="text-lg font-semibold">Sistem Undian</span>
                </div>
                <img src="<?= base_url('assets/images/midone/illustration.svg') ?>" alt="" class="-ml-6 mt-12 w-full max-w-md">
                <h1 class="mt-10 text-4xl font-semibold leading-tight">Undian acara yang adil,<br>transparan &amp; meriah.</h1>
                <p class="mt-5 text-lg text-white/70">Kelola peserta, hadiah, dan ronde dari satu panel.</p>
            </div>
        </div>

        <!-- Formulir -->
        <div class="flex items-center justify-center px-5 py-10 sm:px-10">
            <div class="w-full max-w-md rounded-xl bg-white px-6 py-8 shadow-lg sm:px-8 xl:bg-transparent xl:p-0 xl:shadow-none">
                <div class="mb-6 flex items-center gap-3 xl:hidden">
                    <img src="<?= base_url('assets/logo/logo.svg') ?>" alt="" class="h-10 w-10 object-contain">
                    <span class="text-lg font-semibold text-slate-800">Sistem Undian</span>
                </div>

                <h2 class="text-2xl font-bold text-slate-800 xl:text-3xl">Masuk</h2>
                <p class="mt-2 text-slate-500">Gunakan akun admin untuk mengelola undian.</p>

                <?php if (session()->getFlashdata('error')): ?>
                    <div class="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert" data-auto-hide>
                        <i class="fas fa-circle-exclamation mt-0.5"></i><span><?= esc(session()->getFlashdata('error')) ?></span>
                    </div>
                <?php endif; ?>
                <?php if ($errors = session()->getFlashdata('errors')): ?>
                    <div class="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                        <i class="fas fa-circle-exclamation mt-0.5"></i>
                        <ul><?php foreach ((array) $errors as $e): ?><li><?= esc($e) ?></li><?php endforeach; ?></ul>
                    </div>
                <?php endif; ?>
                <?php if (session()->getFlashdata('success')): ?>
                    <div class="mt-6 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700" role="status" data-auto-hide>
                        <i class="fas fa-circle-check mt-0.5"></i><span><?= esc(session()->getFlashdata('success')) ?></span>
                    </div>
                <?php endif; ?>

                <form action="<?= base_url('masuk') ?>" method="POST" class="mt-8 space-y-4">
                    <?= csrf_field() ?>

                    <div>
                        <label for="username" class="sr-only">Nama pengguna</label>
                        <input type="text" name="username" id="username" required autofocus autocomplete="username"
                               value="<?= old('username') ?>"
                               class="form-input block w-full rounded-lg border-slate-200 px-4 py-3 shadow-xs focus:border-primary focus:ring-4 focus:ring-primary/20"
                               placeholder="Nama pengguna">
                    </div>

                    <div class="relative">
                        <label for="password" class="sr-only">Kata sandi</label>
                        <input type="password" name="password" id="password" required autocomplete="current-password"
                               class="form-input block w-full rounded-lg border-slate-200 px-4 py-3 pr-11 shadow-xs focus:border-primary focus:ring-4 focus:ring-primary/20"
                               placeholder="Kata sandi">
                        <button type="button" id="togglePassword" class="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600" aria-label="Tampilkan kata sandi">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>

                    <label for="remember" class="flex items-center gap-2 text-sm text-slate-500">
                        <input type="checkbox" id="remember" name="remember" class="form-checkbox rounded-sm border-slate-300 text-primary focus:ring-primary/30">
                        Ingat saya
                    </label>

                    <button type="submit" class="w-full rounded-lg bg-primary px-4 py-3 font-medium text-white shadow-md transition hover:bg-primary/90 focus:outline-hidden focus:ring-4 focus:ring-primary/30">
                        Masuk
                    </button>
                </form>

                <p class="mt-10 text-sm text-slate-400">&copy; <?= date('Y') ?> Sistem Undian · ArumiForge</p>
            </div>
        </div>
    </div>

    <script>
        document.getElementById('togglePassword').addEventListener('click', function () {
            const input = document.getElementById('password');
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            this.querySelector('i').className = show ? 'fas fa-eye-slash' : 'fas fa-eye';
            this.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
        });

        setTimeout(() => {
            document.querySelectorAll('[data-auto-hide]').forEach((el) => {
                el.style.transition = 'opacity .5s';
                el.style.opacity = '0';
                setTimeout(() => el.remove(), 500);
            });
        }, 5000);
    </script>
</body>
</html>
