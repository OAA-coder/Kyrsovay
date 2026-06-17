import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useWebSocket from '../hooks/useWebSocket';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api'; // ДОБАВИЛИ ИМПОРТ API

const Chat = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const { messages: liveMessages, sendMessage } = useWebSocket(id);
    const [history, setHistory] = useState([]); 
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef(null);

    // Загружаем историю при открытии чата
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await api.get(`chat-history/${id}/`);
                setHistory(response.data);
            } catch (error) {
                console.error("Ошибка загрузки истории:", error);
            }
        };
        fetchHistory();
    }, [id]);

    // Объединяем историю и новые сообщения из сокета
    const allMessages = [...history, ...liveMessages];

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [allMessages]); 

    const handleSend = (e) => {
        e.preventDefault();
        if (inputText.trim()) {
            sendMessage(inputText);
            setInputText('');
        }
    };

    return (
        <div style={{ backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
            <div style={{ width: '100%', maxWidth: '800px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '70vh' }}>
                
                {/* Шапка чата */}
                <div style={{ backgroundColor: '#5C4033', color: '#F5F5DC', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ margin: 0 }}>Диалог с пользователем #{id}</h3>
                    <button 
                        onClick={() => navigate(-1)} 
                        style={{ backgroundColor: 'transparent', color: '#F5F5DC', border: '1px solid #F5F5DC', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
                    >
                        Назад
                    </button>
                </div>

                {/* Область сообщений */}
                <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', backgroundColor: '#faf8f5', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {allMessages.length === 0 ? (
                        <div style={{ margin: 'auto', color: '#888', textAlign: 'center' }}>
                            <p>Здесь пока пусто.</p>
                            <p>Напишите первое сообщение, чтобы начать сделку!</p>
                        </div>
                    ) : (
                        allMessages.map((msg, index) => {
                            // Проверяем, наше это сообщение или собеседника
                            const isMine = msg.sender_id === user?.id || msg.user === user?.username; // Зависит от того, как бэкенд отдает id
                            
                            return (
                                <div key={index} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                                    <div style={{ 
                                        backgroundColor: isMine ? '#EADDCA' : '#fff', 
                                        color: '#5C4033',
                                        padding: '10px 15px', 
                                        borderRadius: '8px',
                                        border: isMine ? 'none' : '1px solid #ddd',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                    }}>
                                        {msg.text}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '4px', textAlign: isMine ? 'right' : 'left' }}>
                                        {msg.created_at || 'Только что'}
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Поле ввода */}
                <form onSubmit={handleSend} style={{ padding: '1rem', borderTop: '1px solid #ddd', display: 'flex', gap: '10px', backgroundColor: '#fff' }}>
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Введите сообщение..."
                        style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc', outline: 'none' }}
                        autoComplete="off"
                    />
                    <button 
                        type="submit" 
                        disabled={!inputText.trim()}
                        style={{ backgroundColor: '#800000', color: 'white', border: 'none', padding: '0 20px', borderRadius: '4px', cursor: inputText.trim() ? 'pointer' : 'not-allowed', fontWeight: 'bold', opacity: inputText.trim() ? 1 : 0.6 }}
                    >
                        Отправить
                    </button>
                </form>

            </div>
        </div>
    );
};

export default Chat;