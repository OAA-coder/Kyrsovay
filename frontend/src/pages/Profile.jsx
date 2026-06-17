import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ItemCard from '../components/ItemCard';

const Profile = () => {
    const { user, logout } = useAuth();
    const [myItems, setMyItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    
    const [formData, setFormData] = useState({ 
        username: '', 
        email: '',
        bio: '',
        phone: '',
        avatar: null 
    });
    const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchMyItems = async () => {
            try {
                const response = await api.get('my-items/');
                setMyItems(response.data);
            } catch (error) {
                console.error("Ошибка при загрузке лотов:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMyItems();
    }, []);

    const handleEditClick = () => {
        setFormData({ 
            username: user.username || '', 
            email: user.email || '',
            bio: user.bio || '',
            phone: user.phone || '',
            avatar: null 
        });
        setStatusMessage({ text: '', type: '' });
        setIsEditing(true);
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatusMessage({ text: '', type: '' });

        const submitData = new FormData();
        submitData.append('username', formData.username);
        submitData.append('email', formData.email);
        submitData.append('bio', formData.bio);
        submitData.append('phone', formData.phone);
        
        if (formData.avatar) {
            submitData.append('avatar', formData.avatar);
        }

        try {
            await api.put('auth/profile/', submitData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setStatusMessage({ text: 'Профиль успешно обновлен!', type: 'success' });
            setIsEditing(false);
            
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        } catch (error) {
            console.error("Ошибка при обновлении профиля:", error);
            setStatusMessage({ text: 'Ошибка при сохранении. Проверьте данные.', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    // Функция для корректного отображения аватара
    const getAvatarUrl = (photoPath) => {
        if (!photoPath) return null;
        if (photoPath.startsWith('http://') || photoPath.startsWith('https://')) return photoPath;
        return `http://127.0.0.1:8000${photoPath}`;
    };

    if (!user) return null;

    return (
        <div style={{ padding: '2rem', backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)' }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                
                {/* Блок профиля */}
                <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid #EADDCA', marginBottom: '2rem' }}>
                    
                    {statusMessage.text && (
                        <div style={{ padding: '10px', marginBottom: '1rem', borderRadius: '4px', backgroundColor: statusMessage.type === 'success' ? '#e8f5e9' : '#ffebee', color: statusMessage.type === 'success' ? '#2e7d32' : '#c62828' }}>
                            {statusMessage.text}
                        </div>
                    )}

                    {!isEditing ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
                                {/* Аватарка */}
                                <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#EADDCA', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '2px solid #5C4033', flexShrink: 0 }}>
                                    {user.avatar ? (
                                        <img src={getAvatarUrl(user.avatar)} alt="Аватар" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <span style={{ fontSize: '2rem', color: '#888' }}>?</span>
                                    )}
                                </div>
                                
                                <div>
                                    <h2 style={{ color: '#5C4033', margin: '0 0 0.5rem 0' }}>{user.username}</h2>
                                    <p style={{ color: '#888', margin: '0 0 5px 0' }}>{user.email || 'Email не указан'}</p>
                                    {user.phone && <p style={{ color: '#888', margin: '0 0 5px 0' }}>📞 {user.phone}</p>}
                                    {user.bio && <p style={{ color: '#333', margin: '10px 0 0 0', fontStyle: 'italic', maxWidth: '400px' }}>"{user.bio}"</p>}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignSelf: 'flex-start' }}>
                                <button onClick={handleEditClick} style={{ backgroundColor: '#EADDCA', color: '#5C4033', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    Настройки
                                </button>
                                <button onClick={() => navigate('/add-item')} style={{ backgroundColor: '#800000', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    + Добавить лот
                                </button>
                                <button onClick={logout} style={{ backgroundColor: '#fff', color: '#800000', border: '1px solid #800000', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    Выйти
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '500px' }}>
                            <h3 style={{ margin: '0', color: '#5C4033' }}>Настройки профиля</h3>
                            
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '5px', color: '#5C4033', fontWeight: 'bold' }}>Логин *</label>
                                    <input type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} required />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '5px', color: '#5C4033', fontWeight: 'bold' }}>Телефон</label>
                                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} placeholder="+7..." />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', color: '#5C4033', fontWeight: 'bold' }}>Email</label>
                                <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', color: '#5C4033', fontWeight: 'bold' }}>О себе (Био)</label>
                                <textarea value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} rows="3" style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', resize: 'vertical' }} placeholder="Расскажите о своих коллекциях..." />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', color: '#5C4033', fontWeight: 'bold' }}>Аватар</label>
                                <input type="file" accept="image/*" onChange={(e) => setFormData({...formData, avatar: e.target.files[0]})} style={{ width: '100%', padding: '10px', border: '1px dashed #ccc', borderRadius: '4px' }} />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="button" onClick={() => setIsEditing(false)} style={{ flex: 1, padding: '10px', backgroundColor: '#fff', color: '#5C4033', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Отмена</button>
                                <button type="submit" disabled={saving} style={{ flex: 2, padding: '10px', backgroundColor: '#DAA520', color: '#5C4033', border: 'none', borderRadius: '4px', cursor: saving ? 'wait' : 'pointer', fontWeight: 'bold' }}>
                                    {saving ? 'Сохранение...' : 'Сохранить изменения'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                <h3 style={{ color: '#5C4033', borderBottom: '2px solid #800000', paddingBottom: '0.5rem', marginBottom: '1.5rem', display: 'inline-block' }}>Мои лоты</h3>
                
                {loading ? (
                    <p>Загрузка...</p>
                ) : myItems.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#fff', borderRadius: '8px', border: '1px dashed #ccc' }}>
                        <p style={{ color: '#888', marginBottom: '1rem' }}>У вас пока нет выставленных на продажу предметов.</p>
                        <button onClick={() => navigate('/add-item')} style={{ backgroundColor: '#DAA520', color: '#5C4033', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Выставить первый лот</button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                        {myItems.map(item => (
                            <ItemCard key={item.id} item={item} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;