// ==========================================
// EFEK KURSOR BOLA CAHAYA & PARTIKEL
// ==========================================
(function(){
    var cv = document.getElementById('cursorCanvas'), ctx = cv.getContext('2d');
    var W, H, dpr;
    function resize(){
        dpr = Math.min(window.devicePixelRatio||1, 2);
        W = window.innerWidth; H = window.innerHeight;
        cv.width = W*dpr; cv.height = H*dpr;
        ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    window.addEventListener('resize', resize); resize();

    var P = {x:W/2, y:H/2};
    var orb = {x:W/2, y:H/2, vx:0, vy:0};
    var trail = [], parts = [], rings = [];
    var hue = 25, t = 0, last = 0, touched = false; // hue 25 = warna Oranye Neon

    function move(e){ P.x = e.clientX; P.y = e.clientY; touched = true; }
    
    function burst(x, y, n){
        for(var i=0; i<n; i++){
            var a = Math.random()*Math.PI*2, s = 2+Math.random()*5;
            parts.push({x:x, y:y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, life:1, h:hue+Math.random()*20-10, s:3+Math.random()*4});
        }
    }
    
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', function(e){
        move(e);
        burst(e.clientX, e.clientY, 15);
        rings.push({x:e.clientX, y:e.clientY, r:8, a:1, h:hue});
    });

    function frame(ts){
        var dt = Math.min((ts-last)/16.67||1, 3); last = ts; t+=dt;
        var tx = P.x, ty = P.y;
        
        // Animasi melayang otomatis jika belum disentuh
        if(!touched){
            tx = W/2 + Math.cos(t*0.015)*W*0.22;
            ty = H/2 + Math.sin(t*0.021)*H*0.18;
        }
        
        orb.vx += (tx-orb.x)*0.03*dt;
        orb.vy += (ty-orb.y)*0.03*dt;
        var damp = Math.pow(0.84, dt);
        orb.vx *= damp; orb.vy *= damp;
        orb.x += orb.vx*dt; orb.y += orb.vy*dt;
        
        var sp = Math.hypot(orb.vx, orb.vy);

        trail.push({x:orb.x, y:orb.y, h:hue});
        if(trail.length > 30) trail.shift();

        // Munculkan partikel saat bergerak cepat
        if(sp > 1){
            var n = Math.min(3, Math.floor(sp/3));
            for(var k=0; k<n; k++){
                parts.push({x:orb.x, y:orb.y, vx:(Math.random()-.5)*2, vy:(Math.random()-.5)*2, life:1, h:hue, s:2+Math.random()*3});
            }
        }

        ctx.clearRect(0,0,W,H);
        ctx.globalCompositeOperation = 'screen'; // Efek bercahaya (Glow) di background hitam
        var light = 60; // Kecerahan oranye

        // Gambar Jejak Ekor
        ctx.lineCap = 'round';
        for(var i=1; i<trail.length; i++){
            var p = trail[i], q = trail[i-1], f = i/trail.length;
            ctx.strokeStyle = 'hsla('+p.h+',100%,'+light+'%,'+(f*0.7)+')';
            ctx.lineWidth = f*(8+Math.min(sp,10));
            ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }

        // Gambar Partikel Percikan
        for(var j=parts.length-1; j>=0; j--){
            var d = parts[j];
            d.x += d.vx*dt; d.y += d.vy*dt; d.vy += 0.04*dt; d.vx *= 0.985; d.life -= 0.02*dt;
            if(d.life<=0){ parts.splice(j,1); continue; }
            ctx.fillStyle = 'hsla('+d.h+',100%,'+light+'%,'+d.life+')';
            ctx.beginPath(); ctx.arc(d.x, d.y, d.s*d.life, 0, 6.2832); ctx.fill();
        }

        // Gambar Riak Air / Gelombang saat diklik
        for(var m=rings.length-1; m>=0; m--){
            var r = rings[m];
            r.r += 4*dt; r.a -= 0.03*dt;
            if(r.a<=0){ rings.splice(m,1); continue; }
            ctx.strokeStyle = 'hsla('+r.h+',100%,'+light+'%,'+r.a+')';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.2832); ctx.stroke();
        }

        // Gambar Bola Cahaya Utama
        var gr = 30 + sp*1.5; // Ukuran aura glow disesuaikan agar tidak terlalu besar
        var g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, gr);
        g.addColorStop(0, 'hsla('+hue+',100%,70%,0.8)');
        g.addColorStop(1, 'hsla('+hue+',100%,50%,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(orb.x, orb.y, gr, 0, 6.2832); ctx.fill();
        
        // Titik Putih Utama di Tengah
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(orb.x, orb.y, 4, 0, 6.2832); ctx.fill();

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
// ==========================================
// 1. FITUR LACAK LOKASI OTOMATIS (GPS)
// ==========================================
const btnLokasi = document.getElementById('btnLokasi');
const inputLokasi = document.getElementById('lokasi');

btnLokasi.addEventListener('click', function() {
    // Mengecek apakah browser mendukung fitur GPS
    if (navigator.geolocation) {
        // Ubah ikon jadi loading
        btnLokasi.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-lg"></i>';
        
        // Meminta lokasi
        navigator.geolocation.getCurrentPosition(
            // Jika berhasil
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                // Membuat link Google Maps
                const linkMaps = `https://www.google.com/maps?q=${lat},${lng}`;
                
                // Memasukkan link ke dalam kolom lokasi
                inputLokasi.value = linkMaps;
                
                // Ubah ikon tombol jadi sukses (hijau)
                btnLokasi.innerHTML = '<i class="fa-solid fa-check text-lg"></i>';
                btnLokasi.classList.replace('bg-blue-100', 'bg-emerald-100');
                btnLokasi.classList.replace('text-blue-700', 'text-emerald-700');
                btnLokasi.classList.replace('border-blue-200', 'border-emerald-200');
            }, 
            // Jika gagal/ditolak
            function(error) {
                alert('Gagal melacak! Pastikan GPS aktif dan Anda mengizinkan akses lokasi pada browser.');
                btnLokasi.innerHTML = '<i class="fa-solid fa-location-crosshairs text-lg"></i>';
            }
        );
    } else {
        alert('Maaf, browser atau HP Anda tidak mendukung pelacakan lokasi.');
    }
});

// ==========================================
// 2. FITUR KIRIM LAPORAN KE TELEGRAM
// ==========================================
document.getElementById('formPerbaikan').addEventListener('submit', function(e) {
    e.preventDefault();

    const btn = document.getElementById('btnKirim');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Mengirim...';

    // Link URL Google Apps Script Anda
    const urlGoogleScript = 'https://script.google.com/macros/s/AKfycbxwd34CnTOo_GP8lXFLaQT19w25wR0xR-UTCUMl6oB8KgnsYP7vAr_KtRV7TB1oVwnZdw/exec';

    const dataLaporan = {
        nama: document.getElementById('nama').value,
        kategori: document.getElementById('kategori').value,
        lokasi: document.getElementById('lokasi').value,
        deskripsi: document.getElementById('deskripsi').value,
        fotoBase64: null,
        mimeType: null,
        fileName: null
    };

    const fotoInput = document.getElementById('foto');

 // Fungsi untuk menampilkan Struk
    function tampilkanStruk(nama, kategori) {
        const modal = document.getElementById('modalStruk');
        const now = new Date();
        
        // Format jam pengiriman (saat ini)
        const jamKirim = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        
        // Format jam estimasi eksekusi (Misal ditambahkan 45 menit dari sekarang)
        now.setMinutes(now.getMinutes() + 45);
        const jamEksekusi = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

        // Masukkan data ke dalam HTML Struk
        document.getElementById('strukNama').innerText = nama;
        document.getElementById('strukKategori').innerText = kategori;
        document.getElementById('strukJamKirim').innerText = jamKirim + ' WITA';
        document.getElementById('strukJamEksekusi').innerText = jamEksekusi + ' WITA';
        document.getElementById('strukID').innerText = 'TRX-' + Math.floor(100000 + Math.random() * 900000); // ID Acak

        // Munculkan Modal dengan animasi
        modal.classList.remove('hidden');
        setTimeout(() => modal.classList.remove('opacity-0'), 10);
    }

    // Fungsi untuk menutup Struk (Dipanggil oleh tombol TUTUP di HTML)
    window.tutupStruk = function() {
        const modal = document.getElementById('modalStruk');
        modal.classList.add('opacity-0');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }

    // Fungsi untuk mengirim data ke Google
    function kirimKeGoogle(data) {
        fetch(urlGoogleScript, {
            method: 'POST',
            mode: 'no-cors', 
            headers: {
                'Content-Type': 'text/plain;charset=utf-8',
            },
            body: JSON.stringify(data)
        })
        .then(() => {
            // HAPUS ALERT LAMA, GANTI DENGAN MEMANGGIL STRUK
            tampilkanStruk(dataLaporan.nama, dataLaporan.kategori);
            
            document.getElementById('formPerbaikan').reset();
            
            // Kembalikan tombol lokasi ke semula
            btnLokasi.innerHTML = '<i class="fa-solid fa-location-crosshairs text-xl"></i>';
            btnLokasi.className = 'bg-orange-600/20 text-orange-500 px-4 py-3.5 rounded-xl hover:bg-orange-500 hover:text-white transition duration-300 flex-shrink-0 border border-orange-500/30 shadow-[0_0_10px_rgba(255,115,0,0.1)]';
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Gagal mengirim. Pastikan internet Anda lancar.');
        })
        .finally(() => {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-satellite-dish mr-2 animate-pulse"></i> Transmisikan Laporan';
        });
    }
