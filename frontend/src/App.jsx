import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import Login from './pages/Login';
import Catalog from './pages/Catalog';
import ItemDetail from './pages/ItemDetail';
import Chat from './pages/Chat'; // ИМПОРТИРУЕМ ЧАТ
import ChatList from './pages/ChatList';
import Profile from './pages/Profile';
import AddItem from './pages/AddItem';
import Register from './pages/Register';
import Favorites from './pages/Favorites';

// Компонент для защиты приватных маршрутов
const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}>Загрузка...</div>;
    return user ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                    <Header />
                    <Routes>
                        <Route path="/" element={<Catalog />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/item/:id" element={<ItemDetail />} />
                        
                        {/* ЗАЩИЩЕННЫЙ МАРШРУТ ЧАТА */}
                        <Route 
                            path="/chats/:id" 
                            element={
                                <PrivateRoute>
                                    <Chat />
                                </PrivateRoute>
                            } 
                        />
                        <Route path="/chats" element={<PrivateRoute><ChatList /></PrivateRoute>} />
                        {/* Защищенные маршруты Профиля */}
                      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                      <Route path="/add-item" element={<PrivateRoute><AddItem /></PrivateRoute>} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/favorites" element={<PrivateRoute><Favorites /></PrivateRoute>} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;