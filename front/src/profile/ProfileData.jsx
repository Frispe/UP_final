import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { getCurrentUser } from '../api/users';
import './Profile.css';

function ProfileData() {
    const { user } = useContext(AuthContext);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // загрузка данных пользователя при открытии страницы
    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError(null);

                if (!user) {
                    throw new Error('Пользователь не найден');
                }

                const userId = Number(user.ID_user || user.id_user || user.ID_USER);
                if (!userId || isNaN(userId)) {
                    throw new Error('Неверный ID пользователя');
                }

                const userData = await getCurrentUser(userId);
                setData(userData);
            } catch (err) {
                console.error('Ошибка загрузки данных пользователя:', err);
                setError(err.message || 'Не удалось загрузить данные пользователя');
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [user]);

    if (loading) {
        return (
            <div className="profile-section">
                <div className="loading-message">Загрузка данных...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="profile-section">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="profile-section">
                <div className="error-message">Данные пользователя не найдены</div>
            </div>
        );
    }

    return (
        <div className="profile-section">
            <h2 className="section-title">Мои данные</h2>
            <div className="user-data-card">
                <div className="data-row">
                    <span className="data-label">Логин:</span>
                    <span className="data-value">{data.login || 'Не указан'}</span>
                </div>
                <div className="data-row">
                    <span className="data-label">Email:</span>
                    <span className="data-value">{data.email || 'Не указан'}</span>
                </div>
                {data.phone && (
                    <div className="data-row">
                        <span className="data-label">Телефон:</span>
                        <span className="data-value">{data.phone}</span>
                    </div>
                )}
                <div className="data-row">
                    <span className="data-label">Персональная скидка:</span>
                    <span className="data-value discount-value">{data.personal_discount || 0}%</span>
                </div>
            </div>
        </div>
    );
}

export default ProfileData;

