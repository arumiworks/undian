<?php

/**
 * Token Helper
 * Helper functions untuk generate dan manipulasi token display undian
 */

if (!function_exists('generateTokenTampilan')) {
    /**
     * Generate token untuk display undian
     * 
     * @param array $peserta Data peserta
     * @param string $format Format token (nama|id|kodeRandomNumeric|kodeRandomAlphaNum|custom)
     * @param int $urutan Urutan pemenang
     * @return string
     */
    function generateTokenTampilan($peserta, $format = 'nama', $urutan = 1)
    {
        switch ($format) {
            case 'id':
                // Format: ID dengan padding 6 digit
                return 'ID-' . str_pad($peserta['id'], 6, '0', STR_PAD_LEFT);
                
            case 'kodeRandomNumeric':
                // Format: 8 digit angka random
                return generateRandomCode(8, true);
                
            case 'kodeRandomAlphaNum':
                // Format: 8 karakter alphanumeric random
                return generateRandomCode(8, false);
                
            case 'custom':
                // Format: Kombinasi nama + kode
                $firstName = explode(' ', $peserta['nama'])[0];
                $code = strtoupper(substr($firstName, 0, 3)) . generateRandomCode(4, true);
                return $code;
                
            case 'maskedName':
                // Format: Nama dengan partial masking
                return maskName($peserta['nama']);
                
            case 'initials':
                // Format: Inisial nama
                return getInitials($peserta['nama']);
                
            case 'externalCode':
                // Format: Kode eksternal jika ada
                return $peserta['external_code'] ?? generateRandomCode(6, false);
                
            case 'nama':
            default:
                // Format default: Nama lengkap
                return $peserta['nama'];
        }
    }
}

if (!function_exists('generateRandomCode')) {
    /**
     * Generate random code
     * 
     * @param int $length Panjang kode
     * @param bool $numericOnly Hanya angka atau alphanumeric
     * @return string
     */
    function generateRandomCode($length = 8, $numericOnly = false)
    {
        if ($numericOnly) {
            $characters = '0123456789';
        } else {
            $characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        }
        
        $code = '';
        $max = strlen($characters) - 1;
        
        for ($i = 0; $i < $length; $i++) {
            $code .= $characters[random_int(0, $max)];
        }
        
        return $code;
    }
}

if (!function_exists('generateUniqueToken')) {
    /**
     * Generate unique token dengan prefix
     * 
     * @param string $prefix Prefix untuk token
     * @param int $length Panjang random part
     * @return string
     */
    function generateUniqueToken($prefix = 'WIN', $length = 6)
    {
        $timestamp = dechex(time());
        $random = generateRandomCode($length, false);
        return strtoupper($prefix . '-' . $timestamp . '-' . $random);
    }
}

if (!function_exists('maskName')) {
    /**
     * Mask nama untuk privacy
     * 
     * @param string $name Nama lengkap
     * @param int $showChars Jumlah karakter yang ditampilkan
     * @return string
     */
    function maskName($name, $showChars = 3)
    {
        $parts = explode(' ', $name);
        $masked = [];
        
        foreach ($parts as $part) {
            if (strlen($part) <= $showChars) {
                $masked[] = $part;
            } else {
                $visible = substr($part, 0, $showChars);
                $hidden = str_repeat('*', strlen($part) - $showChars);
                $masked[] = $visible . $hidden;
            }
        }
        
        return implode(' ', $masked);
    }
}

if (!function_exists('getInitials')) {
    /**
     * Get initials from name
     * 
     * @param string $name Nama lengkap
     * @param int $maxInitials Maksimal inisial
     * @return string
     */
    function getInitials($name, $maxInitials = 3)
    {
        $words = explode(' ', $name);
        $initials = '';
        $count = 0;
        
        foreach ($words as $word) {
            if ($count >= $maxInitials) break;
            if (strlen($word) > 0) {
                $initials .= strtoupper($word[0]);
                $count++;
            }
        }
        
        return $initials;
    }
}

if (!function_exists('generateDisplayToken')) {
    /**
     * Generate token untuk display dengan animasi
     * 
     * @param array $peserta Data peserta
     * @param array $options Opsi tambahan
     * @return array
     */
    function generateDisplayToken($peserta, $options = [])
    {
        $format = $options['format'] ?? 'nama';
        $urutan = $options['urutan'] ?? 1;
        $hadiah = $options['hadiah'] ?? null;
        $ronde = $options['ronde'] ?? null;
        
        $token = [
            'primary' => generateTokenTampilan($peserta, $format, $urutan),
            'secondary' => null,
            'metadata' => []
        ];
        
        // Add secondary display if needed
        if (isset($options['showId']) && $options['showId']) {
            $token['secondary'] = 'ID: ' . str_pad($peserta['id'], 6, '0', STR_PAD_LEFT);
        }
        
        // Add metadata
        $token['metadata'] = [
            'peserta_id' => $peserta['id'],
            'nama_lengkap' => $peserta['nama'],
            'urutan_ke' => $urutan,
            'timestamp' => time()
        ];
        
        if ($hadiah) {
            $token['metadata']['hadiah'] = $hadiah;
        }
        
        if ($ronde) {
            $token['metadata']['ronde'] = $ronde;
        }
        
        return $token;
    }
}

if (!function_exists('generateAnimationTokens')) {
    /**
     * Generate array of tokens untuk animasi cycling
     * 
     * @param array $kandidat Array peserta kandidat
     * @param string $format Format token
     * @param int $count Jumlah token untuk animasi
     * @return array
     */
    function generateAnimationTokens($kandidat, $format = 'nama', $count = 50)
    {
        $tokens = [];
        $totalKandidat = count($kandidat);
        
        if ($totalKandidat == 0) {
            return $tokens;
        }
        
        // Jika kandidat kurang dari count, duplicate
        if ($totalKandidat < $count) {
            $multiplier = ceil($count / $totalKandidat);
            $expandedKandidat = [];
            
            for ($i = 0; $i < $multiplier; $i++) {
                $expandedKandidat = array_merge($expandedKandidat, $kandidat);
            }
            
            $kandidat = array_slice($expandedKandidat, 0, $count);
        } else {
            // Random sample dari kandidat
            $keys = array_rand($kandidat, min($count, $totalKandidat));
            if (!is_array($keys)) {
                $keys = [$keys];
            }
            
            $sampledKandidat = [];
            foreach ($keys as $key) {
                $sampledKandidat[] = $kandidat[$key];
            }
            $kandidat = $sampledKandidat;
        }
        
        // Generate tokens
        foreach ($kandidat as $k) {
            $tokens[] = generateTokenTampilan($k, $format);
        }
        
        // Shuffle untuk randomize
        shuffle($tokens);
        
        return $tokens;
    }
}

if (!function_exists('generateWinnerCertificate')) {
    /**
     * Generate certificate code untuk pemenang
     * 
     * @param array $pemenang Data pemenang
     * @param array $hadiah Data hadiah
     * @param array $ronde Data ronde
     * @return string
     */
    function generateWinnerCertificate($pemenang, $hadiah, $ronde = null)
    {
        $parts = [
            'RCK', // Rucika prefix
            date('Ymd'), // Date
            str_pad($hadiah['id'], 3, '0', STR_PAD_LEFT), // Hadiah ID
            $ronde ? str_pad($ronde['id'], 2, '0', STR_PAD_LEFT) : '00', // Ronde ID
            str_pad($pemenang['urutan_ke'], 3, '0', STR_PAD_LEFT), // Urutan
            generateRandomCode(4, false) // Random suffix
        ];
        
        return implode('-', $parts);
    }
}

if (!function_exists('validateToken')) {
    /**
     * Validate token format
     * 
     * @param string $token Token to validate
     * @param string $type Type of token
     * @return bool
     */
    function validateToken($token, $type = 'display')
    {
        switch ($type) {
            case 'display':
                // Any non-empty string is valid for display
                return !empty($token);
                
            case 'certificate':
                // Format: RCK-YYYYMMDD-XXX-XX-XXX-XXXX
                $pattern = '/^RCK-\d{8}-\d{3}-\d{2}-\d{3}-[A-Z0-9]{4}$/';
                return preg_match($pattern, $token) === 1;
                
            case 'unique':
                // Format: PREFIX-HEXTIME-RANDOM
                $pattern = '/^[A-Z]{3}-[a-f0-9]+-[A-Z0-9]+$/';
                return preg_match($pattern, $token) === 1;
                
            default:
                return false;
        }
    }
}

if (!function_exists('decodeToken')) {
    /**
     * Decode token to get metadata
     * 
     * @param string $token Token to decode
     * @param string $type Type of token
     * @return array|false
     */
    function decodeToken($token, $type = 'certificate')
    {
        if (!validateToken($token, $type)) {
            return false;
        }
        
        switch ($type) {
            case 'certificate':
                // Format: RCK-YYYYMMDD-XXX-XX-XXX-XXXX
                $parts = explode('-', $token);
                if (count($parts) !== 6) {
                    return false;
                }
                
                return [
                    'prefix' => $parts[0],
                    'date' => $parts[1],
                    'hadiah_id' => intval($parts[2]),
                    'ronde_id' => intval($parts[3]),
                    'urutan' => intval($parts[4]),
                    'random' => $parts[5]
                ];
                
            case 'unique':
                // Format: PREFIX-HEXTIME-RANDOM
                $parts = explode('-', $token);
                if (count($parts) !== 3) {
                    return false;
                }
                
                return [
                    'prefix' => $parts[0],
                    'timestamp' => hexdec($parts[1]),
                    'random' => $parts[2]
                ];
                
            default:
                return false;
        }
    }
}

if (!function_exists('generateQRData')) {
    /**
     * Generate data untuk QR code
     * 
     * @param string $token Token pemenang
     * @param array $additional Data tambahan
     * @return string
     */
    function generateQRData($token, $additional = [])
    {
        $data = [
            'token' => $token,
            'timestamp' => time(),
            'app' => 'RUCIKA_UNDIAN'
        ];
        
        if (!empty($additional)) {
            $data = array_merge($data, $additional);
        }
        
        // Encode as JSON untuk QR
        return json_encode($data);
    }
}

if (!function_exists('formatTokenDisplay')) {
    /**
     * Format token untuk display dengan styling
     * 
     * @param string $token Token
     * @param string $style Style format (default|bold|gradient|animated)
     * @return string HTML formatted token
     */
    function formatTokenDisplay($token, $style = 'default')
    {
        switch ($style) {
            case 'bold':
                return '<span class="font-bold text-2xl">' . esc($token) . '</span>';
                
            case 'gradient':
                return '<span class="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent font-bold text-3xl">' . esc($token) . '</span>';
                
            case 'animated':
                return '<span class="animate-pulse font-bold text-3xl text-indigo-600">' . esc($token) . '</span>';
                
            case 'glow':
                return '<span class="font-bold text-3xl text-white drop-shadow-[0_0_15px_rgba(99,102,241,0.8)]">' . esc($token) . '</span>';
                
            default:
                return '<span>' . esc($token) . '</span>';
        }
    }
}

// Auto-load helper
if (!function_exists('token_helper_loaded')) {
    function token_helper_loaded()
    {
        return true;
    }
}