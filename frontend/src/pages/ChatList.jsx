import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const ChatList = () => {
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChats = async () => {
            try {
                const response = await api.get('my-chats/');
                setChats(response.data);
            } catch (error) {
                console.error("Ошибка загрузки списка чатов:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchChats();
    }, []);

    return (
        <div style={{ padding: '2rem', backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)' }}>
            <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '8px', padding: '2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid #EADDCA' }}>
                <h2 style={{ color: '#5C4033', borderBottom: '2px solid #800000', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>Мои диалоги</h2>
                
                {loading ? (
                    <p>Загрузка диалогов...</p>
                ) : chats.length === 0 ? (
                    <p style={{ color: '#888' }}>У вас пока нет активных диалогов. Зайдите в каталог и напишите продавцу!</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {chats.map(interlocutor => (
                            <Link 
                                key={interlocutor.id} 
                                to={`/chats/${interlocutor.id}`}
                                style={{ display: 'block', padding: '15px', backgroundColor: '#faf8f5', border: '1px solid #EADDCA', borderRadius: '6px', textDecoration: 'none', color: '#5C4033', fontWeight: 'bold', transition: 'background-color 0.2s' }}
                            >
                                Чат с пользователем: {interlocutor.username}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatList;