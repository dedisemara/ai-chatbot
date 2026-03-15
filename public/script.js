const chatHistory = document.getElementById('chat-history');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Menyimpan riwayat percakapan untuk dikirim ke backend
let conversation = [];

function addMessageToUI(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(role === 'user' ? 'user-message' : 'bot-message');
    messageDiv.textContent = text;
    
    chatHistory.appendChild(messageDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight; // Auto scroll ke bawah
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // 1. Tampilkan pesan user di UI
    addMessageToUI('user', text);
    userInput.value = '';
    
    // 2. Tambahkan ke state conversation
    conversation.push({ role: 'user', text: text });

    // Disable input saat loading
    setLoading(true);

    try {
        // 3. Kirim ke backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ conversation })
        });

        const data = await response.json();

        if (response.ok) {
            // 4. Tampilkan balasan dari Gemini
            addMessageToUI('model', data.result);
            
            // Simpan balasan model ke history agar konteks terjaga
            conversation.push({ role: 'model', text: data.result });
        } else {
            throw new Error(data.error || 'Gagal mengambil respon');
        }
    } catch (error) {
        console.error('Error:', error);
        addMessageToUI('model', 'Maaf, terjadi kesalahan saat menghubungi server.');
    } finally {
        setLoading(false);
    }
}

function setLoading(isLoading) {
    sendBtn.disabled = isLoading;
    userInput.disabled = isLoading;
    if (isLoading) {
        sendBtn.textContent = '...';
    } else {
        sendBtn.textContent = 'Kirim';
        userInput.focus();
    }
}

sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});
