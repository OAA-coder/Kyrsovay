import React from 'react';
import { useNavigate } from 'react-router-dom';

const ItemCard = ({ item, isFavoriteView = false, onRemove }) => {
    const navigate = useNavigate();

    const getImageUrl = (photoPath) => {
        if (!photoPath) return null;
        if (photoPath.startsWith('http://') || photoPath.startsWith('https://')) {
            return photoPath;
        }
        return `http://127.0.0.1:8000${photoPath}`;
    };

    return (
        <div style={{ backgroundColor: '#fff', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 4px 8px rgba(0,0,0,0.05)', border: '1px solid #EADDCA', position: 'relative', display: 'flex', flexDirection: 'column' }}>
            
            {/* Крестик для избранного */}
            {onRemove && (
                <button 
                    onClick={(e) => onRemove(item.id, e)}
                    style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: '#fff', color: '#800000', border: 'none', borderRadius: '50%', width: '35px', height: '35px', fontSize: '1.2rem', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}
                >
                    ✖
                </button>
            )}

            {/* Плашка "Снят с продажи" */}
            {!item.is_published && !isFavoriteView && (
                <div style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', zIndex: 1 }}>Снят с продажи</div>
            )}
            
            <div style={{ height: '220px', backgroundColor: '#EADDCA', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
                {item.photo ? (
                    /* Используем нашу функцию для корректного URL */
                    <img src={getImageUrl(item.photo)} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: item.is_published ? 1 : 0.5 }} />
                ) : (
                    <span>Фото отсутствует</span>
                )}
            </div>
            
            <div style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <h3 style={{ color: '#5C4033', margin: '0 0 0.5rem 0', fontSize: '1.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</h3>
                <p style={{ color: '#800000', fontWeight: 'bold', margin: '0 0 0.8rem 0', fontSize: '1.3rem' }}>{item.price} ₽</p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8B7355', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    <span>{item.category_title || 'Без категории'}</span>
                    <span>{isFavoriteView ? `Продавец: ${item.seller_name || 'Не указан'}` : 'Продавец: Вы'}</span>
                </div>
                
                <button onClick={() => navigate(`/item/${item.id}`)} style={{ marginTop: 'auto', width: '100%', padding: '0.6rem', backgroundColor: '#5C4033', color: '#F5F5DC', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                    Подробнее
                </button>
            </div>
        </div>
    );
};

export default ItemCard;