// Получаем элемент видео
const remoteVideo = document.getElementById('remoteVideo');

// Переменные для WebRTC соединения
let peerConnection;
const servers = {
    iceServers: [
        {
            urls: 'stun:stun.l.google.com:19302' // STUN-сервер для обхода NAT
        }
    ]
};

// URL SRS WebRTC API
const srsUrl = 'http://localhost:1985/rtc/v1/whep/?app=live&stream=livestream'; // Замените на ваш адрес сервера SRS

// Функция для создания соединения WebRTC
async function createPeerConnection() {
    peerConnection = new RTCPeerConnection(servers);

    // Обрабатываем ICE-кандидаты
    peerConnection.onicecandidate = event => {
        if (event.candidate) {
            console.log('ICE Candidate:', event.candidate);
            // Отправить кандидата на сервер
        }
    };

    // Обрабатываем получение медиапотока
    peerConnection.ontrack = event => {
        remoteVideo.srcObject = event.streams[0];
        console.log('Получен удаленный поток:', event.streams[0]);
    };

    try {
        // Получаем SDP offer от сервера SRS
        const response = await fetch(srsUrl, {
            method: 'POST',
            body: JSON.stringify({
                api: srsUrl,
                clientip: null,
                sdp: null,
                streamurl: 'webrtc://localhost/live/livestream', // Замените на ваш URL
                tid: Math.floor(Math.random() * 1000000),
                action: 'on_play'
            }),
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        console.log('Ответ от SRS:', data);

        // Устанавливаем локальное описание как offer
        const offer = new RTCSessionDescription({
            type: 'offer',
            sdp: data.sdp
        });
        await peerConnection.setRemoteDescription(offer);

        // Создаем ответ SDP
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        // Отправляем SDP answer на сервер SRS
        await fetch(srsUrl, {
            method: 'POST',
            body: JSON.stringify({
                api: srsUrl,
                clientip: null,
                sdp: answer.sdp,
                streamurl: 'webrtc://localhost/live/livestream', // Замените на ваш URL
                tid: Math.floor(Math.random() * 1000000),
                action: 'on_answer',
                answer: answer.sdp
            }),
            headers: {
                'Content-Type': 'application/json'
            }
        });

    } catch (error) {
        console.error('Ошибка во время воспроизведения:', error);
    }
}

// Инициализация
createPeerConnection();
