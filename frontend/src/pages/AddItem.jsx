import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AddItem = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    
    // Состояние формы
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [photo, setPhoto] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Загружаем список категорий для выпадающего списка
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await api.get('categories/');
                setCategories(response.data.results || response.data);
            } catch (err) {
                console.error('Ошибка загрузки категорий:', err);
            }
        };
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!category) {
            setError('Выберите категорию');
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('category', category);
        formData.append('is_published', 'True');
        
        if (photo) {
            formData.append('photo', photo);
        }

        try {
            await api.post('items/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate('/profile'); // Возвращаем в профиль после успешного создания
        } catch (err) {
            console.error(err);
            setError('Ошибка при сохранении лота. Проверьте правильность данных.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)', display: 'flex', justifyContent: 'center', padding: '2rem' }}>
            <div style={{ width: '100%', maxWidth: '600px', backgroundColor: '#fff', padding: '2rem', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderTop: '4px solid #800000', alignSelf: 'flex-start' }}>
                <h2 style={{ color: '#5C4033', marginBottom: '1.5rem', textAlign: 'center' }}>Новый лот</h2>
                
                {error && <div style={{ backgroundColor: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '4px', marginBottom: '1rem' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div>
                        <label style={{ display: 'block', color: '#5C4033', marginBottom: '5px' }}>Название*</label>
                        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                    </div>

                    <div>
                        <label style={{ display: 'block', color: '#5C4033', marginBottom: '5px' }}>Цена (₽)*</label>
                        <input type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
                    </div>

                    <div>
                        <label style={{ display: 'block', color: '#5C4033', marginBottom: '5px' }}>Категория*</label>
                        <select value={category} onChange={(e) => setCategory(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fff' }}>
                            <option value="">-- Выберите категорию --</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.title}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', color: '#5C4033', marginBottom: '5px' }}>Описание*</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows="5" style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', resize: 'vertical' }} />
                    </div>

                    <div>
                        <label style={{ display: 'block', color: '#5C4033', marginBottom: '5px' }}>Фотография</label>
                        <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} style={{ width: '100%', padding: '10px', border: '1px dashed #ccc', borderRadius: '4px' }} />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button type="button" onClick={() => navigate(-1)} style={{ flex: 1, padding: '12px', backgroundColor: '#EADDCA', color: '#5C4033', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Отмена</button>
                        <button type="submit" disabled={loading} style={{ flex: 2, padding: '12px', backgroundColor: '#800000', color: 'white', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                            {loading ? 'Публикация...' : 'Опубликовать лот'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddItem;