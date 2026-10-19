document.getElementById('formPerbaikan').addEventListener('submit', function(e) {
    e.preventDefault();

    const btn = document.getElementById('btnKirim');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Mengirim...';

    const nama = document.getElementById('nama').value;
    const kategori = document.getElementById('kategori').value;
    const lokasi = document.getElementById('lokasi').value;
    const deskripsi = document.getElementById('deskripsi').value;
    const fotoInput = document.getElementById('foto');

    // Token & Chat ID Anda
    const tokenBot = '8656124135:AAEryOkbN_GQBmFMPlwOW4RnAmeFZKlDqJc'; 
    const chatId = '7575670535';

    const pesan = `🚨 *LAPORAN PERBAIKAN BARU* 🚨\n\n` +
                  `👤 *Nama:* ${nama}\n` +
                  `🔧 *Kategori:* ${kategori}\n` +
                  `📍 *Lokasi:* ${lokasi}\n` +
                  `📝 *Keterangan:* ${deskripsi}`;

    // Fungsi untuk menangani hasil setelah dikirim
    function selesaikanKirim(berhasil) {
        if (berhasil) {
            alert('Laporan & Foto berhasil dikirim ke Telegram!');
            document.getElementById('formPerbaikan').reset();
        } else {
            alert('Gagal mengirim laporan. Periksa koneksi Anda.');
        }
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i> Kirim Laporan ke Telegram';
    }

    // Jika pengguna melampirkan foto
    if (fotoInput.files.length > 0) {
        const formData = new FormData();
        formData.append('chat_id', chatId);
        formData.append('caption', pesan); // Teks laporan jadi caption foto
        formData.append('parse_mode', 'Markdown');
        formData.append('photo', fotoInput.files[0]); // File fotonya

        fetch(`https://api.telegram.org/bot${tokenBot}/sendPhoto`, {
            method: 'POST',
            body: formData
        })
        .then(response => selesaikanKirim(response.ok))
        .catch(error => selesaikanKirim(false));
    } 
    // Jika TIDAK ADA foto yang dilampirkan (hanya teks)
    else {
        fetch(`https://api.telegram.org/bot${tokenBot}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: pesan,
                parse_mode: 'Markdown'
            })
        })
        .then(response => selesaikanKirim(response.ok))
        .catch(error => selesaikanKirim(false));
    }
});
