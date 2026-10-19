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
