// ==========================================
// 0. EFEK BAYANGAN MENGIKUTI KURSOR
// ==========================================
document.addEventListener('mousemove', function(e) {
    // Mengirim koordinat X dan Y mouse ke dalam CSS
    document.body.style.setProperty('--cursor-x', e.clientX + 'px');
    document.body.style.setProperty('--cursor-y', e.clientY + 'px');
});
// ==========================================
// FITUR JAM DIGITAL & STATUS SISTEM
// ==========================================
function updateClock() {
    const now = new Date();
    const jam = now.getHours().toString().padStart(2, '0');
    const menit = now.getMinutes().toString().padStart(2, '0');
    const detik = now.getSeconds().toString().padStart(2, '0');
    
    const clockElement = document.getElementById('liveClock');
    if (clockElement) {
        clockElement.innerText = `SYS.ONLINE // ${jam}:${menit}:${detik} WITA`;
    }
}
// Jalankan jam setiap 1 detik
setInterval(updateClock, 1000);
updateClock();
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

    // Fungsi untuk mengirim data ke Google
    function kirimKeGoogle(data) {
        fetch(urlGoogleScript, {
            method: 'POST',
            mode: 'no-cors', // <--- INI KODE PENYELAMATNYA (Mencegah blokir browser)
            headers: {
                'Content-Type': 'text/plain;charset=utf-8',
            },
            body: JSON.stringify(data)
        })
        .then(() => {
            alert('Laporan berhasil dikirim dengan AMAN ke Telegram!');
            document.getElementById('formPerbaikan').reset();
            
            // Kembalikan tombol lokasi ke semula setelah laporan berhasil dikirim
            btnLokasi.innerHTML = '<i class="fa-solid fa-location-crosshairs text-lg"></i>';
            btnLokasi.className = 'bg-blue-100 text-blue-700 px-4 py-3 rounded-xl hover:bg-blue-200 transition duration-300 flex-shrink-0 border border-blue-200';
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Gagal mengirim. Pastikan internet Anda lancar.');
        })
        .finally(() => {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i> Kirim Laporan ke Telegram';
        });
    }

    // Cek apakah ada foto yang dilampirkan
    if (fotoInput.files.length > 0) {
        const file = fotoInput.files[0];
        const reader = new FileReader();
        
        // Ubah file foto menjadi format teks panjang (Base64)
        reader.onload = function(event) {
            const base64Full = event.target.result;
            dataLaporan.fotoBase64 = base64Full.split(',')[1];
            dataLaporan.mimeType = file.type;
            dataLaporan.fileName = file.name;
            kirimKeGoogle(dataLaporan);
        };
        reader.readAsDataURL(file);
    } else {
        // Jika tidak ada foto, langsung kirim teks saja
        kirimKeGoogle(dataLaporan);
    }
});
