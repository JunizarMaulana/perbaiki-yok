document.getElementById('formPerbaikan').addEventListener('submit', function(e) {
    e.preventDefault();

    const btn = document.getElementById('btnKirim');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Mengirim...';

    const nama = document.getElementById('nama').value;
    const kategori = document.getElementById('kategori').value;
    const lokasi = document.getElementById('lokasi').value;
    const deskripsi = document.getElementById('deskripsi').value;

    // --- MASUKKAN TOKEN & CHAT ID TELEGRAM ANDA DI SINI ---
    const tokenBot = '8656124135:AAEryOkbN_GQBmFMPlwOW4RnAmeFZKlDqJc'; 
    const chatId = '7575670535';
    // ----------------------------------------------------

    const pesan = `🚨 *LAPORAN PERBAIKAN BARU* 🚨\n\n` +
                  `👤 *Nama:* ${nama}\n` +
                  `🔧 *Kategori:* ${kategori}\n` +
                  `📍 *Lokasi:* ${lokasi}\n` +
                  `📝 *Keterangan:* ${deskripsi}`;

    fetch(`https://api.telegram.org/bot${tokenBot}/sendMessage`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            chat_id: chatId,
            text: pesan,
            parse_mode: 'Markdown'
        })
    })
    .then(response => {
        if (response.ok) {
            alert('Laporan berhasil dikirim ke Telegram!');
            document.getElementById('formPerbaikan').reset();
        } else {
            alert('Gagal mengirim laporan. Periksa kembali Token dan Chat ID bot Anda.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert(`Terjadi kesalahan koneksi.`);
    })
    .finally(() => {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i> Kirim Laporan ke Telegram';
    });
});
