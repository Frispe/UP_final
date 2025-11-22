import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import { loginUser, registerUser } from '../api/auth';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const login = async (email, password) => {
        try {
            const userData = await loginUser(email, password);
            setUser(userData);
            return userData;
        } catch (error) {
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const newUser = await registerUser(userData);
            setUser(newUser);
            return newUser;
        } catch (error) {
            throw error;
        }
    };

    const updateUser = (updatedUserData) => {
        setUser(prevUser => {
            if (!prevUser) return prevUser;
            return { ...prevUser, ...updatedUserData };
        });
    };

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error('Ошибка загрузки пользователя из localStorage:', error);
                localStorage.removeItem('user');
            }
        }
    }, []);

    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    const isAuthenticated = !!user;
    const isAdmin = user?.role_name === 'admin';

    const value = {
        user,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        updateUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};


