import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ItemCard from '../components/ItemCard';

const Catalog = () => {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Состояния для поиска и фильтрации
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');

    // Загрузка категорий для выпадающего списка (выполняется один раз)
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await api.get('categories/');
                setCategories(response.data.results || response.data);
            } catch (error) {
                console.error('Ошибка загрузки категорий:', error);
            }
        };
        fetchCategories();
    }, []);

    // Функция загрузки лотов
    const fetchItems = async () => {
        setLoading(true);
        try {
            // Формируем URL с параметрами
            let url = 'items/';
            const params = new URLSearchParams();
            if (searchQuery) params.append('search', searchQuery);
            if (selectedCategory) params.append('category', selectedCategory);
            
            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await api.get(url);
            setItems(response.data.results || response.data);
        } catch (error) {
            console.error('Ошибка при загрузке лотов:', error);
        } finally {
            setLoading(false);
        }
    };

    // Загружаем лоты при первом рендере и при смене категории
    useEffect(() => {
        fetchItems();
    }, [selectedCategory]);

    // Обработчик для кнопки "Найти"
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchItems();
    };

    return (
        <div style={{ padding: '2rem', backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)' }}>
            <h2 style={{ color: '#5C4033', marginBottom: '1.5rem', borderBottom: '3px solid #800000', paddingBottom: '0.5rem', display: 'inline-block' }}>Каталог лотов</h2>
            
            {/* Панель поиска и фильтрации */}
            <div style={{ backgroundColor: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.05)', border: '1px solid #EADDCA', marginBottom: '2rem' }}>
                <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                    
                    {/* Поле ввода текста */}
                    <div style={{ flex: '1 1 300px', display: 'flex' }}>
                        <input 
                            type="text" 
                            placeholder="Найти коллекционный предмет..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ flex: 1, padding: '10px 15px', border: '1px solid #ccc', borderRadius: '4px 0 0 4px', outline: 'none', fontSize: '1rem' }}
                        />
                        <button type="submit" style={{ backgroundColor: '#800000', color: '#fff', border: 'none', padding: '0 20px', borderRadius: '0 4px 4px 0', cursor: 'pointer', fontWeight: 'bold' }}>
                            Найти
                        </button>
                    </div>

                    {/* Выпадающий список категорий */}
                    <div style={{ flex: '0 1 250px' }}>
                        <select 
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            style={{ width: '100%', padding: '12px 15px', border: '1px solid #ccc', borderRadius: '4px', outline: 'none', fontSize: '1rem', backgroundColor: '#fff', color: '#5C4033', cursor: 'pointer' }}
                        >
                            <option value="">Все категории</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.title}</option>
                            ))}
                        </select>
                    </div>

                    {/* Кнопка сброса */}
                    {(searchQuery || selectedCategory) && (
                        <button 
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('');
                                // fetchItems вызовется автоматически из-за изменения selectedCategory (эффект)
                            }}
                            style={{ backgroundColor: '#EADDCA', color: '#5C4033', border: 'none', padding: '0 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Сбросить
                        </button>
                    )}
                </form>
            </div>

            {/* Сетка лотов */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#5C4033', fontSize: '1.2rem' }}>Распаковываем антиквариат...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                    {items.length > 0 ? items.map(item => (
                        <ItemCard key={item.id} item={item} isFavoriteView={true} />
                    )) : (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', backgroundColor: '#fff', borderRadius: '8px', border: '1px dashed #ccc' }}>
                            <p style={{ color: '#5C4033', fontSize: '1.1rem' }}>По вашему запросу ничего не найдено.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Catalog;