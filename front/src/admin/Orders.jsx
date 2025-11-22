import { useState, useEffect } from 'react';
import { getOrders, getOrderById, updateOrder } from '../api/orders';
import { getOrderStatuses } from '../api/orderStatuses';
import './AdminPanel.css';

function Orders({ onError }) {
    const [orders, setOrders] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [orderStatuses, setOrderStatuses] = useState([]);
    const [editId, setEditId] = useState(null);
    const [statusId, setStatusId] = useState('');
    const [oldStatusId, setOldStatusId] = useState('');
    const [selectedStatusFilter, setSelectedStatusFilter] = useState('');

    useEffect(() => {
        load();
        loadOrderStatuses();
    }, []);

    const loadOrderStatuses = async () => {
        try {
            const data = await getOrderStatuses();
            setOrderStatuses(data);
        } catch (error) {
            onError('Ошибка загрузки статусов заказов', error.message);
        }
    };

    const load = async () => {
        try {
            const data = await getOrders();
            const ordersWithProducts = await Promise.all(
                data.map(async (order) => {
                    try {
                        const orderDetails = await getOrderById(order.ID_order || order.id_order || order.ID_ORDER);
                        return {
                            ...order,
                            products: orderDetails.products || []
                        };
                    } catch (error) {
                        return {
                            ...order,
                            products: []
                        };
                    }
                })
            );
            setAllOrders(ordersWithProducts);
            setOrders(ordersWithProducts);
        } catch (error) {
            onError('Ошибка загрузки заказов', error.message);
        }
    };

    useEffect(() => {
        if (selectedStatusFilter === '') {
            setOrders(allOrders);
        } else {
            const filtered = allOrders.filter(order => {
                const orderStatusId = order.order_status_ID || order.order_status_id || order.ORDER_STATUS_ID;
                return orderStatusId === Number(selectedStatusFilter);
            });
            setOrders(filtered);
        }
    }, [selectedStatusFilter, allOrders]);

    const formatProducts = (products) => {
        if (!products || products.length === 0) {
            return 'Нет товаров';
        }
        return products.map(p => 
            `${p.product_name || 'Неизвестный товар'} (${p.quantity} шт.)`
        ).join(', ');
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Не указано';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('ru-RU');
        } catch (e) {
            return dateString;
        }
    };

    const edit = (order) => {
        const orderId = order.ID_order || order.id_order || order.ID_ORDER;
        const currentStatusId = (order.order_status_ID || order.order_status_id || order.ORDER_STATUS_ID).toString();
        setEditId(orderId);
        setStatusId(currentStatusId);
        setOldStatusId(currentStatusId);
    };

    const cancel = () => {
        setEditId(null);
        setStatusId('');
        setOldStatusId('');
    };

    const changed = () => {
        if (!editId) return false;
        return statusId !== oldStatusId;
    };

    const save = async (orderId) => {
        try {
            await updateOrder(orderId, { order_status_ID: Number(statusId) });
            setOrders(prevOrders =>
                prevOrders.map(order => {
                    const oId = order.ID_order || order.id_order || order.ID_ORDER;
                    if (oId === orderId) {
                        const status = orderStatuses.find(s => {
                            const sId = s.ID_order_status || s.id_order_status || s.ID_ORDER_STATUS;
                            return sId === Number(statusId);
                        });
                        return {
                            ...order,
                            order_status_ID: Number(statusId),
                            order_status: status ? status.order_status : order.order_status
                        };
                    }
                    return order;
                })
            );
            setEditId(null);
            setStatusId('');
            setOldStatusId('');
        } catch (error) {
            onError('Ошибка обновления статуса заказа', error.message);
        }
    };

    const getStatusName = (statusId) => {
        const status = orderStatuses.find(s => {
            const sId = s.ID_order_status || s.id_order_status || s.ID_ORDER_STATUS;
            return sId === statusId;
        });
        return status ? status.order_status : 'Неизвестно';
    };

    return (
        <div className="admin-management">
            <h2 className="admin-section-title">Заказы</h2>

            <div className="admin-filter-section">
                <label htmlFor="status-filter" className="admin-filter-label">
                    Фильтр по статусу:
                </label>
                <select
                    id="status-filter"
                    className="admin-filter-select"
                    value={selectedStatusFilter}
                    onChange={(e) => setSelectedStatusFilter(e.target.value)}
                >
                    <option value="">Все статусы</option>
                    {orderStatuses.map(status => {
                        const sId = status.ID_order_status || status.id_order_status || status.ID_ORDER_STATUS;
                        return (
                            <option key={sId} value={sId}>
                                {status.order_status}
                            </option>
                        );
                    })}
                </select>
            </div>

            {orders.length === 0 ? (
                <div className="empty-message">Заказы не найдены</div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Пользователь</th>
                            <th>Способ оплаты</th>
                            <th>Статус</th>
                            <th>Товары</th>
                            <th>Сумма</th>
                            <th>Адрес</th>
                            <th>Дата создания</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => {
                            const orderId = order.ID_order || order.id_order || order.ID_ORDER;
                            const isEditing = editId === orderId;
                            const currentStatusId = order.order_status_ID || order.order_status_id || order.ORDER_STATUS_ID;
                            
                            return (
                                <tr key={orderId}>
                                    <td>{orderId}</td>
                                    <td>{order.user_login || order.user_email || 'Неизвестно'}</td>
                                    <td>{order.payment_method || 'Не указано'}</td>
                                    <td>
                                        {isEditing ? (
                                            <select
                                                value={statusId}
                                                onChange={(e) => setStatusId(e.target.value)}
                                                style={{ width: '100%' }}
                                            >
                                                {orderStatuses.map(status => {
                                                    const sId = status.ID_order_status || status.id_order_status || status.ID_ORDER_STATUS;
                                                    return (
                                                        <option key={sId} value={sId}>
                                                            {status.order_status}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        ) : (
                                            order.order_status || getStatusName(currentStatusId) || 'Не указано'
                                        )}
                                    </td>
                                    <td className="products-cell">{formatProducts(order.products)}</td>
                                    <td>{Math.round(parseFloat(order.total_price) || 0)} ₽</td>
                                    <td>{order.address || 'Не указан'}</td>
                                    <td>{formatDate(order.created_at)}</td>
                                    <td className="actions-cell">
                                        {isEditing ? (
                                            <>
                                                <button
                                                    className="admin-btn admin-btn-secondary"
                                                    onClick={() => save(orderId)}
                                                    disabled={!changed()}
                                                >
                                                    Сохранить
                                                </button>
                                                <button
                                                    className="admin-btn admin-btn-secondary"
                                                    onClick={cancel}
                                                >
                                                    Отмена
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                className="admin-btn admin-btn-secondary"
                                                onClick={() => edit(order)}
                                            >
                                                Редактировать
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default Orders;

