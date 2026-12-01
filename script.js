// ==========================================
// 0. LAYAR PEMBUKA
// ==========================================
const introScreen = document.getElementById('introScreen');
if (introScreen) {
    const closeIntro = () => {
        if (introScreen.classList.contains('hidden')) return;
        introScreen.classList.add('opacity-0');
        setTimeout(() => {
            introScreen.classList.add('hidden');
            introScreen.style.display = 'none';
        }, 500);
    };
    const introDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 2000;
    if (document.readyState === 'complete') {
        setTimeout(closeIntro, introDelay);
    } else {
        window.addEventListener('load', () => setTimeout(closeIntro, introDelay), { once: true });
    }
    introScreen.addEventListener('click', closeIntro);
}

// ==========================================
// 1. FITUR JAM DIGITAL & STATUS SISTEM (HEADER)
// ==========================================
function updateClock() {
    const now = new Date();
    const jam = now.getHours().toString().padStart(2, '0');
    const menit = now.getMinutes().toString().padStart(2, '0');
    const detik = now.getSeconds().toString().padStart(2, '0');

    const clockElement = document.getElementById('liveClock');
    if (clockElement) {
        clockElement.innerText = `ONLINE // ${jam}:${menit}:${detik} WITA`;
    }
}
setInterval(updateClock, 1000);
updateClock();

// ==========================================
// 2. EFEK KURSOR BOLA CAHAYA & PARTIKEL
// ==========================================
(function(){
    var cv = document.getElementById('cursorCanvas');
    if(!cv) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) {
        cv.style.display = 'none';
        return;
    }
    var ctx = cv.getContext('2d');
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
    var hue = 25, t = 0, last = 0, touched = false;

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

        if(sp > 1){
            var n = Math.min(3, Math.floor(sp/3));
            for(var k=0; k<n; k++){
                parts.push({x:orb.x, y:orb.y, vx:(Math.random()-.5)*2, vy:(Math.random()-.5)*2, life:1, h:hue, s:2+Math.random()*3});
            }
        }

        ctx.clearRect(0,0,W,H);
        ctx.globalCompositeOperation = 'screen';
        var light = 60;

        ctx.lineCap = 'round';
        for(var i=1; i<trail.length; i++){
            var p = trail[i], q = trail[i-1], f = i/trail.length;
            ctx.strokeStyle = 'hsla('+p.h+',100%,'+light+'%,'+(f*0.7)+')';
            ctx.lineWidth = f*(8+Math.min(sp,10));
            ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }

        for(var j=parts.length-1; j>=0; j--){
            var d = parts[j];
            d.x += d.vx*dt; d.y += d.vy*dt; d.vy += 0.04*dt; d.vx *= 0.985; d.life -= 0.02*dt;
            if(d.life<=0){ parts.splice(j,1); continue; }
            ctx.fillStyle = 'hsla('+d.h+',100%,'+light+'%,'+d.life+')';
            ctx.beginPath(); ctx.arc(d.x, d.y, d.s*d.life, 0, 6.2832); ctx.fill();
        }

        for(var m=rings.length-1; m>=0; m--){
            var r = rings[m];
            r.r += 4*dt; r.a -= 0.03*dt;
            if(r.a<=0){ rings.splice(m,1); continue; }
            ctx.strokeStyle = 'hsla('+r.h+',100%,'+light+'%,'+r.a+')';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.2832); ctx.stroke();
        }

        var gr = 30 + sp*1.5;
        var g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, gr);
        g.addColorStop(0, 'hsla('+hue+',100%,70%,0.8)');
        g.addColorStop(1, 'hsla('+hue+',100%,50%,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(orb.x, orb.y, gr, 0, 6.2832); ctx.fill();

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(orb.x, orb.y, 4, 0, 6.2832); ctx.fill();

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();


// ==========================================
// 3. FITUR LACAK LOKASI OTOMATIS (GPS)
// ==========================================
const btnLokasi = document.getElementById('btnLokasi');
const inputLokasi = document.getElementById('lokasi');
const mapPreview = document.getElementById('mapPreview');
const mapFrame = document.getElementById('mapFrame');

if (btnLokasi && inputLokasi) {
    btnLokasi.addEventListener('click', function() {
        if (navigator.geolocation) {
            btnLokasi.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-xl"></i>';
            navigator.geolocation.getCurrentPosition(
                function(position) {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    const linkMaps = `https://www.google.com/maps?q=${lat},${lng}`;
                    inputLokasi.value = linkMaps;
                    mapFrame.src = `https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
                    mapPreview.classList.remove('hidden');
                    btnLokasi.innerHTML = '<i class="fa-solid fa-check text-xl"></i>';
                    btnLokasi.className = 'bg-emerald-600/20 text-emerald-500 px-4 py-3.5 rounded-xl border border-emerald-500/30 flex-shrink-0';
                },
                function(error) {
                    alert('Gagal melacak! Pastikan GPS aktif dan Anda mengizinkan akses lokasi.');
                    btnLokasi.innerHTML = '<i class="fa-solid fa-location-crosshairs text-xl"></i>';
                }
            );
        } else {
            alert('Maaf, browser atau HP Anda tidak mendukung pelacakan lokasi.');
        }
    });
}

// ==========================================
// 4. FUNGSI STRUK DIGITAL (MODAL)
// ==========================================
function tampilkanStruk(nama, telepon, kategori, prioritas, reportId) {
    const modal = document.getElementById('modalStruk');
    const now = new Date();

    const jamKirim = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    document.getElementById('strukNama').innerText = nama;
    document.getElementById('strukTelepon').innerText = telepon;
    document.getElementById('strukKategori').innerText = kategori;
    document.getElementById('strukPrioritas').innerText = prioritas;
    document.getElementById('strukJamKirim').innerText = jamKirim + ' WITA';
    document.getElementById('strukID').innerText = reportId;

    // Update link WA untuk memasukkan nomor telepon pelapor
    document.getElementById('strukWhatsapp').href = `https://wa.me/6282126242592?text=${encodeURIComponent(`Halo PERBAIKI YOK, saya ingin mengonfirmasi laporan ${reportId} atas nama ${nama} (${telepon}).`)}`;

    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.remove('opacity-0'), 10);
}

window.tutupStruk = function() {
    const modal = document.getElementById('modalStruk');
    modal.classList.add('opacity-0');
    setTimeout(() => modal.classList.add('hidden'), 300);
}

// ==========================================
// 5. FITUR KIRIM LAPORAN KE TELEGRAM (GOOGLE APPS SCRIPT)
// ==========================================
const formPerbaikan = document.getElementById('formPerbaikan');
const fotoInput = document.getElementById('foto');
const photoPreview = document.getElementById('photoPreview');
const photoPreviewImage = document.getElementById('photoPreviewImage');
const photoInfo = document.getElementById('photoInfo');
const removePhoto = document.getElementById('removePhoto');

if (fotoInput) {
    fotoInput.addEventListener('change', function() {
        const file = fotoInput.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
            alert('Gunakan file gambar dengan ukuran maksimal 8 MB.');
            fotoInput.value = '';
            photoPreview.classList.add('hidden');
            return;
        }
        photoPreviewImage.src = URL.createObjectURL(file);
        photoInfo.textContent = `${file.name} • ${(file.size / 1024 / 1024).toFixed(2)} MB`;
        photoPreview.classList.remove('hidden');
    });
    removePhoto.addEventListener('click', function() {
        fotoInput.value = '';
        photoPreviewImage.removeAttribute('src');
        photoPreview.classList.add('hidden');
    });
}

function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = event => {
            const image = new Image();
            image.onerror = reject;
            image.onload = () => {
                const maxEdge = 1280;
                const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
                resolve({ base64: dataUrl.split(',')[1], mimeType: 'image/jpeg', fileName: file.name.replace(/\.[^.]+$/, '') + '.jpg' });
            };
            image.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
}

if (formPerbaikan) {
    formPerbaikan.addEventListener('submit', function(e) {
        e.preventDefault();

        const btn = document.getElementById('btnKirim');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Mengirim...';

        // PASTIKAN URL INI ADALAH URL GOOGLE APPS SCRIPT YANG BARU (Jika Anda melakukan redeploy)
        const urlGoogleScript = 'https://script.google.com/macros/s/AKfycbxwd34CnTOo_GP8lXFLaQT19w25wR0xR-UTCUMl6oB8KgnsYP7vAr_KtRV7TB1oVwnZdw/exec';

        const reportId = 'PY-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();

        // PENTING: Tambahkan .value untuk telepon di sini agar terkirim ke GAS
        const dataLaporan = {
            reportId: reportId,
            nama: document.getElementById('nama').value,
            telepon: document.getElementById('telepon').value, // <-- INI YANG DITAMBAHKAN
            kategori: document.getElementById('kategori').value,
            prioritas: document.getElementById('prioritas').value,
            lokasi: document.getElementById('lokasi').value,
            deskripsi: document.getElementById('deskripsi').value,
            fotoBase64: null,
            mimeType: null,
            fileName: null
        };

        function kirimKeGoogle(data) {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 20000);
            fetch(urlGoogleScript, {
                method: 'POST',
                mode: 'no-cors',
                signal: controller.signal,
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(data)
            })
            .then(() => {
                tampilkanStruk(dataLaporan.nama, dataLaporan.telepon, dataLaporan.kategori, dataLaporan.prioritas, dataLaporan.reportId);
                formPerbaikan.reset();
                photoPreview.classList.add('hidden');
                photoPreviewImage.removeAttribute('src');
                mapPreview.classList.add('hidden');
                mapFrame.removeAttribute('src');
                if(btnLokasi) {
                    btnLokasi.innerHTML = '<i class="fa-solid fa-location-crosshairs text-xl"></i>';
                    btnLokasi.className = 'bg-orange-600/20 text-orange-500 px-4 py-3.5 rounded-xl hover:bg-orange-500 hover:text-white transition duration-300 flex-shrink-0 border border-orange-500/30 shadow-[0_0_10px_rgba(255,115,0,0.1)]';
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert(error.name === 'AbortError' ? 'Pengiriman terlalu lama. Periksa koneksi lalu coba kembali.' : 'Gagal mengirim. Pastikan internet Anda lancar.');
            })
            .finally(() => {
                clearTimeout(timeout);
                btn.disabled = false;
                btn.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i> Kirim Laporan';
            });
        }

        if (fotoInput && fotoInput.files.length > 0) {
            const file = fotoInput.files[0];
            compressImage(file)
                .then(result => {
                    dataLaporan.fotoBase64 = result.base64;
                    dataLaporan.mimeType = result.mimeType;
                    dataLaporan.fileName = result.fileName;
                    kirimKeGoogle(dataLaporan);
                })
                .catch(() => {
                    alert('Foto gagal diproses. Coba gunakan foto lain.');
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i> Kirim Laporan';
                });
        } else {
            kirimKeGoogle(dataLaporan);
        }
    });
}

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

    const tooltip = document.getElementById('chatbotTooltip');
    if (tooltip) tooltip.style.opacity = '0';

    if (open) setTimeout(() => chatbotInput.focus(), 220);
}

function addChatbotMessage(text, role, isError = false) {
    const message = document.createElement('div');
    message.className = `chat-message ${role}${isError ? ' error' : ''} animate-fade-in`;

    if (role === 'bot') {
        const label = document.createElement('span');
        label.className = 'chat-message-label';
        label.textContent = 'VALT';
        message.appendChild(label);

        const content = document.createElement('span');
        content.innerHTML = text;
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

    return null;
}

async function askYoki(rawQuestion) {
    const question = rawQuestion.trim();
    if (!question || chatbotBusy) return;

    addChatbotMessage(question, 'user');
    chatbotInput.value = '';
    chatbotInput.style.height = 'auto';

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

if (chatbotWidget) {
    chatbotLauncher.addEventListener('click', () => setChatbotOpen(!chatbotWidget.classList.contains('is-open')));
    chatbotClose.addEventListener('click', () => setChatbotOpen(false));
    chatbotForm.addEventListener('submit', event => {
        event.preventDefault();
        askYoki(chatbotInput.value);
    });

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

    setTimeout(() => {
        const tooltip = document.getElementById('chatbotTooltip');
        if (tooltip && !chatbotPanel.classList.contains('active')) {
            tooltip.style.opacity = '1';
            setTimeout(() => { tooltip.style.opacity = '0'; }, 5000);
        }
    }, 2000);
}
// ==========================================
// 7. MODUL DIAGNOSA KERUSAKAN OTOMATIS
// ==========================================
const kamusDiagnosa = {
    "Fasilitas Umum": {
        tanya: "Bagian fasilitas mana yang mengalami kerusakan?",
        opsi: [
            { teks: "Pintu / Jendela macet atau kaca pecah", prioritas: "Penting", warna: "bg-orange-600/30 text-orange-400 border border-orange-500", sebab: "Engsel aus atau benturan fisik.", saran: "Hindari area pecahan kaca dan beri tanda peringatan.", teknisi: "Bawa peralatan pertukangan, kunci pas, pelumas" },
            { teks: "Atap bocor / plafon berisiko runtuh", prioritas: "Darurat", warna: "bg-red-600/30 text-red-400 border border-red-500", sebab: "Rembesan air hujan merusak struktur plafon.", saran: "Kosongkan area di bawah plafon yang melengkung.", teknisi: "Bawa tangga lipat, terpal darurat, gergaji" }
        ]
    },
    "Kelistrikan / Lampu": {
        tanya: "Bagaimana kondisi kelistrikan di lokasi saat ini?",
        opsi: [
            { teks: "Mati total & tercium bau hangus / percikan api", prioritas: "Darurat", warna: "bg-red-600/30 text-red-400 border border-red-500", sebab: "Korsleting arus pendek atau MCB terbakar.", saran: "JANGAN sentuh kotak sekring! Jauhi area dan matikan aliran utama jika aman.", teknisi: "Bawa MCB pengganti, tang amper, isolasi listrik" },
            { teks: "Lampu berkedip atau hanya satu ruangan mati", prioritas: "Normal", warna: "bg-emerald-600/30 text-emerald-400 border border-emerald-500", sebab: "Bohlam putus atau fitting lampu longgar.", saran: "Matikan saklar dinding ruangan tersebut.", teknisi: "Bawa tespen, bohlam cadangan, tangga" }
        ]
    },
    "Saluran Air": {
        tanya: "Seberapa parah kondisi gangguan airnya?",
        opsi: [
            { teks: "Pipa pecah menyembur deras / banjir", prioritas: "Darurat", warna: "bg-red-600/30 text-red-400 border border-red-500", sebab: "Sambungan pipa terlepas akibat tekanan pompa.", saran: "Tutup keran utama (stop kran) di meteran air sekarang juga.", teknisi: "Bawa lem PVC, sok drat, gergaji pipa" },
            { teks: "Keran menetes terus atau saluran mampet", prioritas: "Penting", warna: "bg-orange-600/30 text-orange-400 border border-orange-500", sebab: "Karet seal aus atau penumpukan kotoran di pipa.", saran: "Tampung air dengan ember agar lantai tidak licin.", teknisi: "Bawa seal tape, kunci inggris, kawat pembersih" }
        ]
    },
    "IT / Jaringan": {
        tanya: "Apa indikator yang terlihat pada perangkat/modem?",
        opsi: [
            { teks: "Lampu LOS pada modem berkedip merah", prioritas: "Penting", warna: "bg-orange-600/30 text-orange-400 border border-orange-500", sebab: "Kabel fiber optik putus atau tertekuk tajam.", saran: "Cek kabel tipis di belakang modem, pastikan tidak terjepit.", teknisi: "Bawa fusion splicer, patch cord fiber, OPM" },
            { teks: "WiFi terhubung tapi tidak ada internet", prioritas: "Normal", warna: "bg-emerald-600/30 text-emerald-400 border border-emerald-500", sebab: "Gangguan DNS atau IP Conflict sementara.", saran: "Matikan modem 30 detik lalu nyalakan kembali (Restart).", teknisi: "Bawa laptop konfigurasi, LAN tester" }
        ]
    }
};

const selectKategori = document.getElementById('kategori');
const modulDiagnosa = document.getElementById('modulDiagnosa');

if (selectKategori && modulDiagnosa) {
    selectKategori.addEventListener('change', function() {
        // Mencocokkan nilai kategori (mendukung teks dengan/tanpa "/ Gedung" dll)
        const kunci = Object.keys(kamusDiagnosa).find(k => this.value.includes(k));
        const diagHasil = document.getElementById('diagHasil');
        const diagBadge = document.getElementById('diagBadge');
        
        if (!kunci) {
            modulDiagnosa.classList.add('hidden');
            return;
        }

        const data = kamusDiagnosa[kunci];
        document.getElementById('diagPertanyaan').innerText = data.tanya;
        const wadahOpsi = document.getElementById('diagOpsi');
        wadahOpsi.innerHTML = '';
        diagHasil.classList.add('hidden');
        diagBadge.classList.add('hidden');

        data.opsi.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'text-left text-xs p-2.5 rounded-lg border border-white/10 bg-black/50 hover:border-orange-500 text-slate-200 transition';
            btn.innerText = item.teks;

            btn.onclick = () => {
                // Tandai tombol aktif
                Array.from(wadahOpsi.children).forEach(b => b.classList.remove('border-orange-500', 'bg-orange-950/60'));
                btn.classList.add('border-orange-500', 'bg-orange-950/60');

                // Tampilkan hasil diagnosa
                diagBadge.innerText = item.prioritas.toUpperCase();
                diagBadge.className = `text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${item.warna}`;
                diagBadge.classList.remove('hidden');

                document.getElementById('diagPenyebab').innerText = item.sebab;
                document.getElementById('diagSaran').innerText = item.saran;
                document.getElementById('diagTeknisi').innerText = item.teknisi;
                diagHasil.classList.remove('hidden');

                // Otomatis menyesuaikan dropdown Prioritas & mengisi catatan ke Deskripsi
                const selectPrioritas = document.getElementById('prioritas');
                if (selectPrioritas) selectPrioritas.value = item.prioritas;

                const inputDeskripsi = document.getElementById('deskripsi');
                if (inputDeskripsi && !inputDeskripsi.value.includes('[Diagnosa:')) {
                    inputDeskripsi.value = `[Diagnosa: ${item.sebab}] ` + inputDeskripsi.value;
                }
            };

            wadahOpsi.appendChild(btn);
        });

        modulDiagnosa.classList.remove('hidden');
    });
}
