// ==========================================
// 6. CHATBOT MASKOT VALT (SMART SYSTEM)
// ==========================================
const CHATBOT_API_URL = 'https://script.google.com/macros/s/AKfycbw_3I0B_NlA3JV78SoIp8e-qBhKc5vk24ISXi5tU6Aiy3hxWnSmlMY54k6lispKy4Sa/exec'; 

const chatbotWidget = document.getElementById('chatbotWidget');
const chatbotPanel = document.getElementById('chatbotPanel');
const chatbotLauncher = document.getElementById('chatbotLauncher');
const chatbotClose = document.getElementById('chatbotClose');
const chatbotForm = document.getElementById('chatbotForm');
const chatbotInput = document.getElementById('chatbotInput');
const chatbotSend = document.getElementById('chatbotSend');
const chatbotMessages = document.getElementById('chatbotMessages');
const chatbotQuickButtons = Array.from(document.querySelectorAll('[data-chat-question]'));
let chatbotConversation = [];
let chatbotBusy = false;

function setChatbotOpen(open) {
    chatbotWidget.classList.toggle('is-open', open);
    chatbotPanel.setAttribute('aria-hidden', String(!open));
    chatbotLauncher.setAttribute('aria-expanded', String(open));
    const notif = chatbotLauncher.querySelector('.chatbot-notification');
    if (notif) notif.style.display = open ? 'none' : '';
    
    // Sembunyikan tooltip juga saat dibuka
    const tooltip = document.getElementById('chatbotTooltip');
    if (tooltip) tooltip.style.opacity = '0';
    
    if (open) setTimeout(() => chatbotInput.focus(), 220);
}

// Menambahkan pesan ke UI (Mendukung format HTML/Baris Baru untuk Bot)
function addChatbotMessage(text, role, isError = false) {
    const message = document.createElement('div');
    message.className = `chat-message ${role}${isError ? ' error' : ''} animate-fade-in`;
    
    if (role === 'bot') {
        const label = document.createElement('span');
        label.className = 'chat-message-label';
        label.textContent = 'VALT';
        message.appendChild(label);
        
        const content = document.createElement('span');
        content.innerHTML = text; // Memungkinkan tag <br> atau <b>
        message.appendChild(content);
    } else {
        message.appendChild(document.createTextNode(text));
    }
    
    chatbotMessages.appendChild(message);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    return message;
}

function addChatbotTyping() {
    const message = document.createElement('div');
    message.className = 'chat-message bot animate-fade-in';
    message.innerHTML = '<span class="chat-message-label">VALT // MEMPROSES</span><span class="text-orange-500 font-mono animate-pulse">Mengetik...</span>';
    chatbotMessages.appendChild(message);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    return message;
}

function setChatbotBusy(busy) {
    chatbotBusy = busy;
    chatbotInput.disabled = busy;
    chatbotSend.disabled = busy;
    chatbotQuickButtons.forEach(button => { button.disabled = busy; });
}

// OTAK LOKAL VALT (Super Pintar & Responsif)
function getLocalKnowledgeAnswer(question) {
    const text = question.toLowerCase();
    
    // 1. Sapaan
    if (/(halo|hai|pagi|siang|sore|malam|assalamualaikum|ping|hei)/.test(text)) 
        return 'Sistem VALT siap. Halo! 👋 Ada yang bisa saya bantu terkait pelaporan kerusakan di PERBAIKI YOK?';
    
    // 2. Ucapan Terima Kasih
    if (/(terima kasih|makasih|thanks|tq|oke|sip|baik|mantap)/.test(text)) 
        return 'Sama-sama! Sistem VALT selalu siap beroperasi. ⚡ Jangan ragu bertanya jika Anda butuh panduan lainnya.';
    
    // 3. Cara Lapor
    if (/(cara|lapor|form|kirim|bikin|buat|gimana)/.test(text)) 
        return 'Untuk membuat laporan, silakan ikuti protokol berikut:<br><br>1. Buka <b>FORM PENGADUAN</b>.<br>2. Masukkan <b>Nama</b> Pelapor.<br>3. Pilih <b>Kategori & Prioritas</b> Kerusakan.<br>4. Tekan ikon <b>Target (GPS)</b> untuk Koordinat Lokasi otomatis.<br>5. Tulis <b>Detail Laporan</b> dan lampirkan foto.<br>6. Klik <b>Kirim Laporan</b>.';
    
    // 4. Kategori
    if (/(kategori|jenis|kerusakan apa|apa aja|fasilitas)/.test(text)) 
        return 'Kami melayani penanganan berbagai kategori berikut:<br><br>🏢 Fasilitas Umum/Gedung<br>💡 Kelistrikan/Lampu<br>🚰 Saluran Air/Plumbing<br>🌐 IT/Jaringan<br>📱 HP Rusak<br>🏍️ Motor Mogok<br>📌 Dan Lainnya.';
    
    // 5. Lokasi / GPS
    if (/(gps|lokasi|maps|koordinat|kordinat|alamat|titik)/.test(text)) 
        return 'Sistem kami terhubung dengan satelit GPS. 🛰️<br><br>Cukup tekan <b>ikon Target (Crosshair)</b> di sebelah kolom lokasi. Pastikan Anda memberikan <b>izin akses lokasi (Allow)</b> pada browser HP/Laptop Anda agar koordinat otomatis terisi akurat.';
    
    // 6. Estimasi & Waktu
    if (/(estimasi|berapa lama|datang|menit|waktu|kapan|lama)/.test(text)) 
        return 'Setelah laporan masuk, sistem akan menetapkan status <b>"MENUNGGU KONFIRMASI"</b>. <br><br>Waktu penanganan aktual sangat bergantung pada antrean, jarak lokasi, dan tingkat prioritas. Gunakan tombol WhatsApp pada struk untuk meminta teknisi segera meluncur! ⏱️';
    
    // 7. Prioritas
    if (/(prioritas|darurat|penting|normal|bahaya)/.test(text)) 
        return 'Terdapat 3 tingkat prioritas penanganan:<br><br>🟢 <b>Normal:</b> Kondisi aman, tidak membahayakan.<br>🟠 <b>Penting:</b> Mengganggu aktivitas operasional/belajar.<br>🔴 <b>Darurat:</b> Berisiko dan mengancam keselamatan.<br><br>Mohon gunakan status Darurat dengan bijak.';
    
    // 8. Foto / Lampiran
    if (/(foto|gambar|lampiran|bukti|kamera)/.test(text)) 
        return 'Lampiran visual (foto) sangat membantu teknisi menganalisis kerusakan sebelum tiba di lokasi. 📸<br><br>Sistem kami akan otomatis mengompres (mengecilkan ukuran) foto Anda di latar belakang agar proses pengiriman laporan menjadi super cepat.';
    
    // 9. Status & Resi
    if (/(status|lacak|id transaksi|resi|id referensi|cek)/.test(text)) 
        return 'Setiap laporan yang berhasil ditransmisikan akan mendapatkan <b>Struk Digital & ID Referensi</b> unik (Contoh: PY-XXX). <br><br>Simpan ID tersebut dan klik tombol WhatsApp di bagian bawah struk untuk melacak status penanganan langsung ke tim teknisi.';
    
    // 10. Identitas VALT
    if (/(kamu siapa|valt|bot|robot|admin|pembuat|junizar)/.test(text)) 
        return 'Saya adalah <b>VALT</b>, Asisten Virtual Cerdas dari sistem PERBAIKI YOK yang dikembangkan oleh <b>Junizar Maulana</b>. 🤖 Saya diprogram khusus untuk memandu warga melakukan pelaporan kerusakan dengan efisien.';
    
    return null; // Jika tidak ada yang cocok, lempar ke API / Fallback
}

async function askYoki(rawQuestion) {
    const question = rawQuestion.trim();
    if (!question || chatbotBusy) return;
    
    addChatbotMessage(question, 'user');
    chatbotInput.value = '';
    chatbotInput.style.height = 'auto';

    // 1. Cek Otak Lokal Terlebih Dahulu (Prioritas Utama)
    const localAnswer = getLocalKnowledgeAnswer(question);
    if (localAnswer) {
        setChatbotBusy(true);
        const typing = addChatbotTyping();
        // Beri jeda 600ms agar terasa natural (seperti sedang berpikir)
        setTimeout(() => {
            typing.remove();
            addChatbotMessage(localAnswer, 'bot');
            setChatbotBusy(false);
            chatbotInput.focus();
        }, 600);
        return;
    }

    // 2. Jika tidak ada di Otak Lokal, gunakan API (atau Fallback)
    setChatbotBusy(true);
    const typing = addChatbotTyping();
    try {
        const response = await fetch(CHATBOT_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ question, conversation: chatbotConversation.slice(-4) })
        });
        const data = await response.json();
        if (!response.ok || !data.answer) throw new Error();
        
        typing.remove();
        addChatbotMessage(data.answer, 'bot');
        chatbotConversation.push({ role: 'user', text: question }, { role: 'model', text: data.answer });
    } catch (error) {
        // Fallback terakhir jika API mati/error dan pertanyaan tidak dikenali
        typing.remove();
        addChatbotMessage('Maaf, memori VALT belum menyimpan jawaban spesifik untuk itu. 🤖 <br><br>Anda bisa bertanya hal lain seperti: <i>"Cara lapor"</i>, <i>"Kategori kerusakan"</i>, <i>"Fungsi GPS"</i>, atau <i>"Estimasi teknisi"</i>.', 'bot');
    } finally {
        setChatbotBusy(false);
        chatbotInput.focus();
    }
}

// Event Listeners UI Chatbot
if (chatbotWidget) {
    chatbotLauncher.addEventListener('click', () => setChatbotOpen(!chatbotWidget.classList.contains('is-open')));
    chatbotClose.addEventListener('click', () => setChatbotOpen(false));
    chatbotForm.addEventListener('submit', event => { event.preventDefault(); askYoki(chatbotInput.value); });
    
    chatbotInput.addEventListener('input', () => {
        chatbotInput.style.height = 'auto';
        chatbotInput.style.height = `${Math.min(chatbotInput.scrollHeight, 88)}px`;
    });
    
    chatbotInput.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            chatbotForm.dispatchEvent(new Event('submit'));
        }
    });
    
    chatbotQuickButtons.forEach(button => button.addEventListener('click', () => askYoki(button.dataset.chatQuestion)));

    // Efek Tooltip Otomatis Muncul di awal
    setTimeout(() => {
        const tooltip = document.getElementById('chatbotTooltip');
        if (tooltip && !chatbotPanel.classList.contains('active')) {
            tooltip.style.opacity = '1';
            setTimeout(() => { tooltip.style.opacity = '0'; }, 6000);
        }
    }, 2500);
}
