import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
    const { user, logout } = useAuth();

    return (
        <header style={{ backgroundColor: '#5C4033', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#F5F5DC', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ backgroundColor: '#DAA520', color: '#5C4033', padding: '5px 12px', fontWeight: 'bold', borderRadius: '4px', fontSize: '1.5rem', fontFamily: 'serif' }}>К</div>
                <Link to="/" style={{ color: '#F5F5DC', textDecoration: 'none', fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '1px' }}>Коллекционер</Link>
            </div>
            
            <nav style={{ display: 'flex', gap: '20px', alignItems: 'center', fontWeight: '500' }}>
                <Link to="/" style={{ color: '#F5F5DC', textDecoration: 'none' }}>Каталог</Link>
                
                {user ? (
                    <>
                        <Link to="/favorites" style={{ color: '#F5F5DC', textDecoration: 'none' }}>Избранное</Link>
                        <Link to="/chats" style={{ color: '#F5F5DC', textDecoration: 'none' }}>Чаты</Link>
                        <Link to="/profile" style={{ color: '#F5F5DC', textDecoration: 'none' }}>Профиль</Link>
                        <button onClick={logout} style={{ backgroundColor: '#800000', color: '#fff', border: 'none', padding: '6px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Выйти</button>
                    </>
                ) : (
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <Link to="/login" style={{ backgroundColor: 'transparent', color: '#F5F5DC', border: '1px solid #F5F5DC', textDecoration: 'none', padding: '6px 16px', borderRadius: '4px', fontWeight: 'bold' }}>Войти</Link>
                        <Link to="/register" style={{ backgroundColor: '#DAA520', color: '#5C4033', textDecoration: 'none', padding: '6px 16px', borderRadius: '4px', fontWeight: 'bold' }}>Регистрация</Link>
                    </div>
                )}
            </nav>
        </header>
    );
};

export default Header;