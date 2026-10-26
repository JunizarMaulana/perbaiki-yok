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
        content.innerHTML = text; // Memungkinkan tag HTML
        message.appendChild(content);
    } else {
        message.appendChild(document.createTextNode(text));
    }
    
    chatbotMessages.appendChild(message);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    return message;
}

// Animasi Mengetik VALT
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
    
    if (/(halo|hai|pagi|siang|sore|malam|assalamualaikum|ping|hei)/.test(text)) 
        return 'Sistem VALT siap. Halo! 👋 Ada yang bisa saya bantu terkait pelaporan di PERBAIKI YOK?';
    
    if (/(terima kasih|makasih|thanks|tq|oke|sip|baik|mantap)/.test(text)) 
        return 'Sama-sama! Sistem VALT selalu siaga 24/7. ⚡ Jangan ragu bertanya jika butuh panduan lainnya.';
    
    if (/(cara|lapor|form|kirim|bikin|buat|gimana|pengaduan)/.test(text)) 
        return '<b>Panduan Melapor:</b><br><br>1. Isi <b>Nama Pelapor</b>.<br>2. Pilih <b>Kategori & Prioritas</b>.<br>3. Klik ikon <b>Target (GPS)</b> untuk lokasi otomatis.<br>4. Tulis <b>Detail Laporan</b> dan lampirkan Foto (jika ada).<br>5. Klik <b>Kirim Laporan</b>.';
    
    if (/(kategori|jenis|kerusakan apa|apa aja|fasilitas|pilihan)/.test(text)) 
        return '<b>Kategori Penanganan:</b><br><br>🏢 Fasilitas Umum / Gedung<br>💡 Kelistrikan / Lampu<br>🚰 Saluran Air / Plumbing<br>🌐 IT / Jaringan<br>📱 HP Rusak<br>🏍️ Motor Mogok<br>📌 Lainnya';
    
    if (/(gps|lokasi|maps|koordinat|kordinat|alamat|titik)/.test(text)) 
        return 'Sistem kami didukung pelacakan satelit. 🛰️<br><br>Cukup klik ikon <b>Target (Crosshair)</b> di kolom lokasi, lalu beri izin akses (Allow) pada browser agar koordinat otomatis terisi akurat.';
    
    if (/(estimasi|berapa lama|datang|menit|waktu|kapan|lama|jadwal)/.test(text)) 
        return 'Waktu penanganan bergantung pada antrean, jarak tempuh teknisi, dan tingkat prioritas laporan. ⏱️<br><br>Gunakan tombol WhatsApp di struk resi Anda untuk mengonfirmasi dan meminta teknisi segera meluncur!';
    
    if (/(prioritas|darurat|penting|normal|bahaya)/.test(text)) 
        return '<b>Tingkat Prioritas:</b><br><br>🟢 <b>Normal:</b> Kondisi aman.<br>🟠 <b>Penting:</b> Mengganggu aktivitas operasional.<br>🔴 <b>Darurat:</b> Mengancam keselamatan (Mohon gunakan dengan bijak).';
    
    if (/(foto|gambar|lampiran|bukti|kamera)/.test(text)) 
        return 'Foto sangat membantu teknisi kami menganalisis masalah sebelum tiba di lokasi! 📸<br><br>Sistem otomatis mengecilkan (compress) ukuran foto agar pengiriman laporan tetap super cepat.';
    
    if (/(status|lacak|id transaksi|resi|id referensi|cek)/.test(text)) 
        return 'Setelah terkirim, Anda akan mendapat <b>Struk Digital & ID Referensi</b> (Cth: PY-XXX). <br><br>Klik tombol WhatsApp di struk tersebut untuk melacak status penanganan langsung ke pusat komando kami.';
    
    if (/(kamu siapa|valt|bot|robot|admin|pembuat|junizar|developer)/.test(text)) 
        return 'Saya adalah <b>VALT</b>, Asisten Virtual berbasis algoritma dari sistem PERBAIKI YOK yang dikembangkan oleh <b>Junizar Maulana</b>. 🤖 Saya bertugas 24 jam untuk memandu Anda!';
    
    return null; // Fallback ke API jika tidak ada kecocokan
}

// Logika Pemrosesan Pesan
async function askYoki(rawQuestion) {
    const question = rawQuestion.trim();
    if (!question || chatbotBusy) return;
    
    addChatbotMessage(question, 'user');
    chatbotInput.value = '';
    chatbotInput.style.height = 'auto';

    // 1. Cek Data Lokal Dulu
    const localAnswer = getLocalKnowledgeAnswer(question);
    if (localAnswer) {
        setChatbotBusy(true);
        const typing = addChatbotTyping();
        
        setTimeout(() => {
            typing.remove();
            addChatbotMessage(localAnswer, 'bot');
            setChatbotBusy(false);
            chatbotInput.focus();
        }, 600);
        return;
    }

    // 2. Fallback ke API jika tidak ditemukan di memori lokal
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
        typing.remove();
        addChatbotMessage('Maaf, memori saya belum menyimpan rincian tersebut. 🤖 <br><br>Coba tanyakan seputar: <i>"Cara lapor"</i>, <i>"Kategori kerusakan"</i>, <i>"Fungsi GPS"</i>, atau <i>"Siapa pembuatmu?"</i>.', 'bot');
    } finally {
        setChatbotBusy(false);
        chatbotInput.focus();
    }
}

// Pemasangan Event Listeners
if (chatbotWidget) {
    chatbotLauncher.addEventListener('click', () => setChatbotOpen(!chatbotWidget.classList.contains('is-open')));
    chatbotClose.addEventListener('click', () => setChatbotOpen(false));
    chatbotForm.addEventListener('submit', event => { 
        event.preventDefault(); 
        askYoki(chatbotInput.value); 
    });
    
    // Auto-resize kotak ketik
    chatbotInput.addEventListener('input', () => {
        chatbotInput.style.height = 'auto';
        chatbotInput.style.height = `${Math.min(chatbotInput.scrollHeight, 88)}px`;
    });
    
    // Enter untuk mengirim
    chatbotInput.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            chatbotForm.dispatchEvent(new Event('submit'));
        }
    });
    
    // Klik tombol cepat
    chatbotQuickButtons.forEach(button => button.addEventListener('click', () => askYoki(button.dataset.chatQuestion)));

    // Munculkan Tooltip Sapaan Otomatis
    setTimeout(() => {
        const tooltip = document.getElementById('chatbotTooltip');
        if (tooltip && !chatbotPanel.classList.contains('active')) {
            tooltip.style.opacity = '1';
            setTimeout(() => { tooltip.style.opacity = '0'; }, 5000);
        }
    }, 2000);
}
