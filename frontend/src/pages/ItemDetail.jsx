import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';


const ItemDetail = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    
    useEffect(() => {
        const fetchItemDetail = async () => {
            try {
                // Запрашиваем конкретный лот по ID
                const response = await api.get(`items/${id}/`);
                setItem(response.data);
                // Проверяем, есть ли товар в избранном (только для авторизованных)
                if (user) {
                    const favResponse = await api.get('favorites/');
                    const isFav = favResponse.data.some(favItem => favItem.id === response.data.id);
                    setIsFavorite(isFav);
                }
            } catch (err) {
                console.error('Ошибка при загрузке лота:', err);
                setError('Лот не найден или был удален');
            } finally {
                setLoading(false);
            }
        };
        
        fetchItemDetail();
    }, [id]);

    const handleContactSeller = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        // Перенаправляем на страницу чата с ID продавца
        navigate(`/chats/${item.seller.id}`);
    };

    const handleToggleFavorite = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setActionLoading(true);
        try {
            const response = await api.post(`favorites/${item.id}/toggle/`);
            if (response.data.status === 'added') {
                setIsFavorite(true);
            } else {
                setIsFavorite(false);
            }
        } catch (error) {
            console.error("Ошибка при изменении избранного:", error);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '4rem', color: '#5C4033', backgroundColor: '#F5F5DC', minHeight: '100vh' }}>Загрузка деталей...</div>;
    }

    if (error || !item) {
        return <div style={{ textAlign: 'center', padding: '4rem', color: '#800000', backgroundColor: '#F5F5DC', minHeight: '100vh' }}>{error}</div>;
    }

    return (
        <div style={{ padding: '2rem', backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)', display: 'flex', justifyContent: 'center' }}>
            <div style={{ maxWidth: '900px', width: '100%', backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid #EADDCA', display: 'flex', flexDirection: 'column', md: { flexDirection: 'row' } }}>
                
                {/* Блок с фотографией */}
                <div style={{ flex: '1', minHeight: '300px', backgroundColor: '#EADDCA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.photo ? (
                        <img src={item.photo} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'contain', maxHeight: '500px' }} />
                    ) : (
                        <span style={{ color: '#888', fontSize: '1.2rem' }}>Фото отсутствует</span>
                    )}
                </div>
                
                {/* Информационный блок */}
                <div style={{ flex: '1', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ marginBottom: 'auto' }}>
                        <span style={{ backgroundColor: '#DAA520', color: '#5C4033', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                            {item.category?.title || 'Категория не указана'}
                        </span>
                        <h2 style={{ color: '#5C4033', marginTop: '1rem', marginBottom: '0.5rem', fontSize: '2rem' }}>{item.title}</h2>
                        <p style={{ color: '#800000', fontWeight: 'bold', fontSize: '2rem', margin: '0 0 1.5rem 0' }}>{item.price} ₽</p>
                        
                        <div style={{ borderTop: '1px solid #EADDCA', borderBottom: '1px solid #EADDCA', padding: '1rem 0', marginBottom: '1.5rem' }}>
                            <h4 style={{ margin: '0 0 0.5rem 0', color: '#5C4033' }}>Описание:</h4>
                            <p style={{ color: '#333', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{item.description}</p>
                        </div>
                        
                        <div style={{ color: '#8B7355', fontSize: '0.9rem', marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.3rem 0' }}>Опубликовано: {new Date(item.created_at).toLocaleDateString('ru-RU')}</p>
                            <p style={{ margin: '0' }}>Продавец: <strong style={{ color: '#5C4033' }}>{item.seller?.username}</strong></p>
                        </div>
                    </div>
                    
                    {/* Кнопка связи отображается, если пользователь не является продавцом своего же товара */}
                    {/* Кнопка Избранного */}
                    <div style={{ marginBottom: '1rem' }}>
                        <button 
                            onClick={handleToggleFavorite}
                            disabled={actionLoading}
                            style={{ 
                                width: '100%', 
                                padding: '1rem', 
                                backgroundColor: isFavorite ? '#fff' : '#DAA520', 
                                color: isFavorite ? '#800000' : '#5C4033', 
                                border: isFavorite ? '2px solid #800000' : 'none', 
                                borderRadius: '4px', 
                                cursor: actionLoading ? 'wait' : 'pointer', 
                                fontWeight: 'bold', 
                                fontSize: '1.1rem', 
                                transition: 'all 0.2s',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                        >
                            <span style={{ fontSize: '1.3rem' }}>{isFavorite ? '♥' : '♡'}</span>
                            {isFavorite ? 'В избранном' : 'Добавить в избранное'}
                        </button>
                    </div>
                    {(!user || user.username !== item.seller?.username) && (
                        <button 
                            onClick={handleContactSeller}
                            style={{ width: '100%', padding: '1rem', backgroundColor: '#800000', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem', transition: 'background-color 0.2s' }}
                        >
                            Связаться с продавцом
                        </button>
                    )}
                    {user && user.username === item.seller?.username && (
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#EADDCA', color: '#5C4033', borderRadius: '4px', fontWeight: 'bold' }}>
                            Это ваш лот
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ItemDetail;