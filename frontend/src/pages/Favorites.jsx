import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ItemCard from '../components/ItemCard';

const Favorites = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchFavorites = async () => {
            try {
                const response = await api.get('favorites/');
                setFavorites(response.data);
            } catch (error) {
                console.error("Ошибка при загрузке избранного:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchFavorites();
    }, []);

    const handleRemove = async (id, e) => {
        e.stopPropagation(); // Предотвращаем клик по самой карточке и переход на страницу лота
        try {
            await api.post(`favorites/${id}/toggle/`);
            setFavorites(favorites.filter(item => item.id !== id));
        } catch (error) {
            console.error("Ошибка при удалении:", error);
        }
    };

    return (
        <div style={{ padding: '2rem', backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)' }}>
            <h2 style={{ color: '#5C4033', marginBottom: '1.5rem', borderBottom: '3px solid #800000', paddingBottom: '0.5rem', display: 'inline-block' }}>Моё избранное</h2>
            
            {loading ? (
                <p>Загрузка...</p>
            ) : favorites.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#fff', borderRadius: '8px', border: '1px dashed #ccc' }}>
                    <p style={{ color: '#888', marginBottom: '1rem', fontSize: '1.1rem' }}>Вы пока ничего не добавили в избранное.</p>
                    <button onClick={() => navigate('/')} style={{ backgroundColor: '#DAA520', color: '#5C4033', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                        Перейти в каталог
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                    {favorites.map(item => (
                        <ItemCard 
                            key={item.id} 
                            item={item} 
                            isFavoriteView={true} 
                            onRemove={handleRemove} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Favorites;