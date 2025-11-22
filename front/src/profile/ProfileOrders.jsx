import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { getOrders } from '../api/orders';
import './Profile.css';

function ProfileOrders() {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // загрузка всех заказов пользователя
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

                const data = await getOrders(userId);
                setOrders(data || []);
            } catch (err) {
                console.error('Ошибка загрузки заказов:', err);
                setError(err.message || 'Не удалось загрузить заказы');
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [user]);

    // форматирование даты для отображения
    const format = (dateString) => {
        if (!dateString) return 'Не указана';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return dateString;
        }
    };

    if (loading) {
        return (
            <div className="profile-section">
                <div className="loading-message">Загрузка заказов...</div>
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

    return (
        <div className="profile-section">
            <h2 className="section-title">Мои заказы</h2>
            {orders.length === 0 ? (
                <div className="no-orders-message">
                    У вас пока нет заказов
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map(order => {
                        const orderId = order.ID_order || order.id_order || order.ID_ORDER;
                        return (
                            <div key={orderId} className="order-card">
                                <div className="order-header">
                                    <div className="order-number">
                                        Заказ №{orderId}
                                    </div>
                                    <div className={`order-status status-${order.order_status_ID || order.order_status_id}`}>
                                        {order.order_status || 'Не указан'}
                                    </div>
                                </div>
                                <div className="order-details">
                                    <div className="order-detail-row">
                                        <span className="detail-label">Дата создания:</span>
                                        <span className="detail-value">{format(order.created_at)}</span>
                                    </div>
                                    <div className="order-detail-row">
                                        <span className="detail-label">Общая сумма:</span>
                                        <span className="detail-value price-value">
                                            {Math.round(parseFloat(order.total_price) || 0)} ₽
                                        </span>
                                    </div>
                                    {order.address && (
                                        <div className="order-detail-row">
                                            <span className="detail-label">Адрес доставки:</span>
                                            <span className="detail-value">{order.address}</span>
                                        </div>
                                    )}
                                    {order.delivery_date && (
                                        <div className="order-detail-row">
                                            <span className="detail-label">Дата доставки:</span>
                                            <span className="detail-value">{format(order.delivery_date)}</span>
                                        </div>
                                    )}
                                    {order.payment_method && (
                                        <div className="order-detail-row">
                                            <span className="detail-label">Способ оплаты:</span>
                                            <span className="detail-value">{order.payment_method}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default ProfileOrders;

