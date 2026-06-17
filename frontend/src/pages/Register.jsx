import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await api.post('auth/register/', { username, email, password });
            // После успешной регистрации перекидываем на страницу логина
            navigate('/login');
        } catch (err) {
            console.error('Ошибка регистрации:', err);
            // Если бэкенд вернул ошибку валидации (например, логин занят)
            if (err.response && err.response.data) {
                const errorMessages = Object.values(err.response.data).flat();
                setError(errorMessages.join(' '));
            } else {
                setError('Произошла ошибка при регистрации. Попробуйте еще раз.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#F5F5DC', minHeight: 'calc(100vh - 75px)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', padding: '2.5rem', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderTop: '4px solid #800000', width: '100%', maxWidth: '400px' }}>
                <h2 style={{ color: '#5C4033', textAlign: 'center', marginBottom: '1.5rem' }}>Регистрация</h2>
                
                {error && <div style={{ backgroundColor: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
                
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#5C4033', fontWeight: 'bold' }}>Логин *</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                        required 
                    />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#5C4033', fontWeight: 'bold' }}>Email</label>
                    <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                    />
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#5C4033', fontWeight: 'bold' }}>Пароль *</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                        required 
                    />
                </div>
                
                <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.75rem', backgroundColor: '#DAA520', color: '#5C4033', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>
                    {loading ? 'Создание аккаунта...' : 'Зарегистрироваться'}
                </button>

                <div style={{ textAlign: 'center', fontSize: '0.9rem', color: '#5C4033' }}>
                    Уже есть аккаунт? <Link to="/login" style={{ color: '#800000', fontWeight: 'bold', textDecoration: 'none' }}>Войти</Link>
                </div>
            </form>
        </div>
    );
};

export default Register;