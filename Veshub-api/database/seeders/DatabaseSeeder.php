<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $pw  = Hash::make('password123');

        // ===== Akun admin (SRS: dibuat lewat seeder, bukan registrasi) =====
        $adminId = DB::table('users')->insertGetId([
            'name' => 'Admin VES', 'email' => 'admin@veshub.com',
            'password' => Hash::make('admin123'), 'role' => 'admin', 'status' => 'approved',
            'validated_at' => $now, 'created_at' => $now, 'updated_at' => $now,
        ]);

        // ===== Divisi (sesuai Figma: 14+9+8+7+5+5 = 48 anggota) =====
        $divisions = [
            ['Mobile Legends', 'Latihan, scrim, dan persiapan turnamen Mobile Legends. Menyusun roster, jadwal latihan mingguan, dan evaluasi hasil pertandingan.', 14],
            ['Valorant', 'Pembinaan tim Valorant dan scrim antar kampus, termasuk analisis strategi dan pemilihan peta.', 9],
            ['PUBG Mobile', 'Pembinaan tim PUBG Mobile dan mabar rutin untuk seluruh anggota.', 8],
            ['Creative & Media', 'Desain, konten media sosial, dan dokumentasi seluruh kegiatan VES.', 7],
            ['Humas & Sponsorship', 'Relasi eksternal, kerja sama dengan kampus lain, dan pencarian sponsor.', 5],
            ['Event & Operasional', 'Perencanaan dan pelaksanaan event VES, mulai dari teknis lapangan hingga perlengkapan.', 5],
        ];
        $divIds = [];
        foreach ($divisions as $d) {
            $divIds[] = DB::table('divisions')->insertGetId([
                'name' => $d[0], 'description' => $d[1], 'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // ===== 48 anggota Approved (anggota01@student.upnjatim.ac.id = anggota pertama) =====
        $n = 0;
        foreach ($divisions as $i => $d) {
            for ($k = 0; $k < $d[2]; $k++) {
                $n++;
                $uid = DB::table('users')->insertGetId([
                    'name' => $n === 1 ? 'Anggota Contoh' : 'Anggota '.str_pad($n, 2, '0', STR_PAD_LEFT),
                    'email' => $n === 1 ? 'anggota01@student.upnjatim.ac.id' : 'anggota'.str_pad($n, 2, '0', STR_PAD_LEFT).'@student.upnjatim.ac.id',
                    'password' => $n === 1 ? Hash::make('member123') : $pw,
                    'role' => 'member', 'status' => 'approved', 'admin_id' => $adminId,
                    'validated_at' => $now, 'created_at' => $now, 'updated_at' => $now,
                ]);
                DB::table('member_profiles')->insert([
                    'user_id' => $uid, 'division_id' => $divIds[$i],
                    'nim' => '2210'.str_pad($n, 5, '0', STR_PAD_LEFT),
                    'created_at' => $now, 'updated_at' => $now,
                ]);
            }
        }

        // ===== Profil organisasi =====
        DB::table('organization_profiles')->insert([
            'user_id' => $adminId,
            'vision' => 'Menjadi wadah esport mahasiswa yang berprestasi, sportif, dan terbuka bagi seluruh civitas kampus.',
            'mission' => "1. Membina atlet esport mahasiswa melalui latihan rutin, scrim, dan evaluasi tim.\n2. Menyelenggarakan turnamen dan kegiatan komunitas yang terbuka untuk umum.\n3. Membangun budaya bermain yang sehat, sportif, dan seimbang dengan kegiatan akademik.\n4. Mengelola organisasi secara transparan, mulai dari keanggotaan, merchandise, hingga event.",
            'history' => 'UKM Veteran Esport (VES) dibentuk oleh sekelompok mahasiswa yang gemar bermain game kompetitif dan ingin menyalurkannya secara terarah. Dari komunitas kecil yang bermain bersama di lab komputer, VES berkembang menjadi organisasi dengan beberapa divisi game, divisi pendukung, dan agenda turnamen tahunan. Seiring bertambahnya anggota, kebutuhan pengelolaan yang rapi ikut meningkat, sehingga VES Hub dibangun sebagai pusat informasi, keanggotaan, merchandise, dan pendaftaran event.',
            'achievements' => "Juara 2 Turnamen Mobile Legends Antar Kampus 2025|Tim divisi Mobile Legends menembus final dari 24 tim peserta.\nPenyelenggara VES Cup 2025|Turnamen internal yang diikuti 16 tim dari berbagai kampus.\n48 Anggota Aktif|Tersebar di tiga divisi game dan tiga divisi pendukung.",
            'contact' => 'Instagram: @veteran_esport',
            'created_at' => $now, 'updated_at' => $now,
        ]);

        // ===== Produk (sesuai Figma) =====
        $jersey = DB::table('products')->insertGetId([
            'name' => 'Jersey VES - PO Batch 3',
            'description' => 'Jersey resmi Veteran Esport motif kamuflase hitam-emas. Bahan ringan dan adem, nyaman dipakai untuk latihan maupun turnamen. Pre-Order Batch 3 dengan jumlah terbatas (Special Offer). Tersedia ukuran S sampai 4XL, cek size chart sebelum memesan.',
            'price' => 110000, 'stock' => 0, 'type' => 'batch', 'member_discount_percent' => 10,
            'status' => 'available', 'image' => 'Jersey.png', 'category' => 'jersey',
            'created_at' => $now, 'updated_at' => $now,
        ]);
        foreach ([['S',68,50,4],['M',70,52,8],['L',72,54,10],['XL',74,56,8],['2XL',76,58,5],['3XL',78,60,3],['4XL',80,62,2]] as $s) {
            DB::table('product_sizes')->insert(['product_id' => $jersey, 'size' => $s[0], 'length_cm' => $s[1], 'width_cm' => $s[2], 'stock' => $s[3], 'created_at' => $now, 'updated_at' => $now]);
        }

        $tshirt = DB::table('products')->insertGetId([
            'name' => 'T-Shirt VES',
            'description' => 'Kaos resmi Veteran Esport dengan desain komunitas. Pre-Order Batch 3 (Special Offer), tersedia ukuran S sampai 3XL.',
            'price' => 85000, 'stock' => 0, 'type' => 'batch', 'member_discount_percent' => 10,
            'status' => 'available', 'image' => 'tshirt.png', 'category' => 't-shirt',
            'created_at' => $now, 'updated_at' => $now,
        ]);
        foreach ([['S',66,48,6],['M',68,50,14],['L',70,52,18],['XL',72,54,12],['2XL',74,56,6],['3XL',76,58,4]] as $s) {
            DB::table('product_sizes')->insert(['product_id' => $tshirt, 'size' => $s[0], 'length_cm' => $s[1], 'width_cm' => $s[2], 'stock' => $s[3], 'created_at' => $now, 'updated_at' => $now]);
        }

        foreach ([
            ['Lanyard VES', 'Lanyard merchandise resmi VES.', 15000, 120, 'Lanyard.png', 'lanyard'],
            ['Keychain Elang', 'Gantungan kunci bertema elang VES.', 10000, 90, 'keychain.png', 'keychain'],
            ['Pin VES', 'Pin logo VES.', 5000, 0, 'pin.png', 'pin'],
            ['Sticker Pack', 'Paket stiker bertema VES.', 10000, 150, 'stiker.png', 'sticker'],
        ] as $p) {
            DB::table('products')->insert([
                'name' => $p[0], 'description' => $p[1], 'price' => $p[2], 'stock' => $p[3],
                'type' => 'fixed', 'member_discount_percent' => 10,
                'status' => $p[3] > 0 ? 'available' : 'sold_out', 'image' => $p[4], 'category' => $p[5],
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // ===== Event (sesuai Figma) + peserta Approved agar "Peserta 12/16" muncul =====
        $events = [
            ['VES Cup Mobile Legends 2026', 'Turnamen Mobile Legends antar tim dengan kuota 16 tim. Daftar tanpa akun.', 'Aula Utama Kampus', '2026-12-20 09:00', '2026-12-10 23:59', 16, 'open', 12],
            ['Scrim Valorant Antar Kampus', 'Sesi scrim Valorant antar kampus.', 'Online · Discord', '2026-12-05 19:00', '2026-12-03 23:59', 10, 'open', 6],
            ['Open Mabar PUBG Mobile', 'Sesi mabar PUBG Mobile bersama komunitas VES.', 'Lab Komputer', '2026-11-28 15:00', '2026-11-25 23:59', 20, 'closed', 20],
            ['Nobar Grand Final MPL', 'Nonton bersama grand final MPL.', 'Ruang Multimedia', '2026-11-10 18:00', '2026-11-08 23:59', 30, 'finished', 28],
        ];
        foreach ($events as $ei => $e) {
            $eid = DB::table('events')->insertGetId([
                'user_id' => $adminId, 'title' => $e[0], 'description' => $e[1], 'location' => $e[2],
                'event_date' => $e[3], 'registration_deadline' => $e[4], 'quota' => $e[5], 'status' => $e[6],
                'created_at' => $now, 'updated_at' => $now,
            ]);
            for ($k = 1; $k <= $e[7]; $k++) {
                DB::table('event_registrations')->insert([
                    'event_id' => $eid, 'registration_type' => 'participant',
                    'guest_name' => 'Peserta '.$k, 'guest_phone' => '081200000'.str_pad($k, 3, '0', STR_PAD_LEFT),
                    'guest_email' => 'peserta'.$k.'.e'.$eid.'@example.com', 'team_name' => 'Tim '.$k,
                    'status' => 'approved', 'admin_id' => $adminId, 'validated_at' => $now,
                    'created_at' => $now, 'updated_at' => $now,
                ]);
            }
        }

        // ===== Berita (sesuai Figma) =====
        $news = [
            ['Open PO Merchandise Batch 3 Resmi Dibuka', 'Jersey dan T-Shirt edisi terbatas sudah bisa dipesan. Cek ukuran dan harga di katalog.', '2026-11-25'],
            ['VES Cup 2026: Pendaftaran Peserta Dibuka', 'Turnamen Mobile Legends antar tim dengan kuota 16 tim. Daftar tanpa akun.', '2026-11-24'],
            ['Open Recruitment Panitia VES Cup', 'Anggota VES dapat mendaftar sebagai panitia dan memilih bagian kepanitiaan.', '2026-11-23'],
            ['Hasil Scrim Valorant Antar Kampus', 'Rekap hasil pertandingan scrim dan catatan evaluasi untuk tim Valorant.', '2026-11-21'],
            ['Mengenal Divisi Mobile Legends VES', 'Kenali kegiatan, jadwal latihan, dan cara bergabung di divisi Mobile Legends.', '2026-11-19'],
            ['Jadwal Latihan Rutin Bulan Desember', 'Jadwal latihan setiap divisi selama Desember 2026 sudah tersedia.', '2026-11-17'],
        ];
        foreach ($news as $i => $nw) {
            DB::table('news')->insert([
                'user_id' => $adminId, 'image' => 'news-'.($i + 1).'.jpg', 'title' => $nw[0], 'content' => $nw[1]."\n\nInformasi lengkap akan diumumkan melalui kanal resmi UKM Veteran Esport.",
                'published_at' => $nw[2].' 09:00:00', 'created_at' => $now, 'updated_at' => $now,
            ]);
        }
    }
}

