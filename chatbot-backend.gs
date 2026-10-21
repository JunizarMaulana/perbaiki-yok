/**
 * Backend aman untuk chatbot Valt di Google Apps Script.
 * Simpan GEMINI_API_KEY melalui Project Settings > Script Properties.
 * Jangan menulis API key langsung di file ini atau repositori GitHub.
 */
function doPost(e) {
  try {
    const input = JSON.parse(e.postData.contents || '{}');
    const question = String(input.question || '').trim().slice(0, 600);
    const knowledge = String(input.knowledge || '').slice(0, 12000);

    if (!question) return jsonResponse({ error: 'Pertanyaan kosong.' });

    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) return jsonResponse({ error: 'GEMINI_API_KEY belum diatur.' });

    const systemInstruction = [
      'Anda adalah VALT, asisten virtual resmi website PERBAIKI YOK.',
      'Jawab dalam bahasa Indonesia dengan ramah, ringkas, dan jelas, maksimal dua paragraf.',
      'Gunakan hanya basis pengetahuan yang diberikan. Jika informasi tidak tersedia, katakan dengan jujur.',
      'Jangan mengarang status laporan, identitas teknisi, kontak, biaya, atau kebijakan.',
      'Jangan meminta kata sandi, PIN, OTP, data pembayaran, atau data sensitif.',
      'VALT memberi panduan dan tidak mengirim laporan atas nama pengguna.',
      '\nBASIS PENGETAHUAN:\n' + knowledge
    ].join(' ');

    const history = Array.isArray(input.conversation) ? input.conversation.slice(-8) : [];
    const contents = history
      .filter(item => item && (item.role === 'user' || item.role === 'model') && item.text)
      .map(item => ({ role: item.role, parts: [{ text: String(item.text).slice(0, 1200) }] }));
    contents.push({ role: 'user', parts: [{ text: question }] });

    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent';
    const response = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': apiKey },
      payload: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: 350 }
      }),
      muteHttpExceptions: true
    });

    const data = JSON.parse(response.getContentText() || '{}');
    if (response.getResponseCode() < 200 || response.getResponseCode() >= 300) {
      return jsonResponse({ error: data.error && data.error.message ? data.error.message : 'Gemini API gagal.' });
    }

    const parts = data.candidates && data.candidates[0] && data.candidates[0].content
      ? data.candidates[0].content.parts || []
      : [];
    const answer = parts.map(part => part.text || '').join('\n').trim();
    return jsonResponse({ answer: answer || 'Maaf, saya belum dapat memberikan jawaban.' });
  } catch (error) {
    return jsonResponse({ error: String(error && error.message ? error.message : error) });
  }
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
