import { useEffect, useRef, useState } from 'react';

const useWebSocket = (userId) => {
    const [messages, setMessages] = useState([]);
    const socketRef = useRef(null);

    useEffect(() => {
        if (!userId) return;

        // Подключаемся к нашему Consumer'у на бэкенде
        const token = localStorage.getItem('access_token');
        const wsUrl = `ws://127.0.0.1:8000/ws/chat/${userId}/?token=${token}`;
        socketRef.current = new WebSocket(wsUrl);

        socketRef.current.onopen = () => {
            console.log('WebSocket соединен');
        };

        socketRef.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.message) {
                setMessages((prev) => [...prev, data.message]);
            }
        };

        socketRef.current.onclose = () => {
            console.log('WebSocket отключен');
        };

        return () => {
            if (socketRef.current) {
                socketRef.current.close();
            }
        };
    }, [userId]);

    const sendMessage = (text) => {
        if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            socketRef.current.send(JSON.stringify({ message: text }));
        }
    };

    return { messages, sendMessage };
};

export default useWebSocket;