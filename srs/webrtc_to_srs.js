// Получаем элементы видео
const localVideo = document.getElementById('localVideo');

// Переменные для соединения
let localStream;
let peerConnection;
const servers = {
    iceServers: [
        {
            urls: 'stun:stun.l.google.com:19302' // STUN-сервер для обхода NAT
        }
    ]
};

// URL SRS WebRTC API
const srsUrl = 'http://localhost:1985/rtc/v1/whip/?ice-ufrag=6pk11386&ice-pwd=l91z529147ri9163933p51c4&app=live&stream=livestream'; // Измените на ваш адрес сервера SRS

// Функция для получения видеопотока с веб-камеры
async function startStream() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.srcObject = localStream;
    } catch (error) {
        console.error('Ошибка при получении доступа к камере:', error);
    }
}

// Функция для создания соединения WebRTC
async function createPeerConnection() {
    peerConnection = new RTCPeerConnection(servers);

    // Добавляем локальные медиа-треки в соединение
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    // Обрабатываем ICE-кандидаты
    peerConnection.onicecandidate = event => {
        if (event.candidate) {
            console.log('ICE Candidate:', event.candidate);
            // Отправить кандидата на сервер SRS
        }
    };

    // Обрабатываем установку удаленного потока
    peerConnection.ontrack = event => {
        // Добавьте код для обработки удаленного потока, если требуется
    };

    try {
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);

        // Отправить SDP offer на сервер SRS
        const response = await fetch(srsUrl, {
            method: 'POST',
            body: JSON.stringify({
                api: srsUrl,
                clientip: null,
                sdp: offer.sdp,
                streamurl: 'webrtc://localhost/live/livestream', // Замените на свой URL
                tid: Math.floor(Math.random() * 1000000),
                action: 'on_publish',
                offer: offer.sdp
            }),
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        console.log('Ответ от SRS:', data);

        // Установите удаленное описание от сервера (ответ SDP)
        await peerConnection.setRemoteDescription(new RTCSessionDescription({
            type: 'answer',
            sdp: data.sdp
        }));

    } catch (error) {
        console.error('Ошибка создания offer:', error);
    }
}

// Инициализация
startStream().then(() => {
    createPeerConnection();
});
