import { useState, useEffect } from 'react';
import { getPaymentMethods, createPaymentMethod, updatePaymentMethod, deletePaymentMethod } from '../api/paymentMethods';
import './AdminPanel.css';

function PaymentMethods({ onError }) {
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [name, setName] = useState('');
    const [editId, setEditId] = useState(null);
    const [values, setValues] = useState({});
    const [oldValues, setOldValues] = useState({});

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        try {
            const data = await getPaymentMethods();
            setPaymentMethods(data);
        } catch (error) {
            onError('Ошибка загрузки способов оплаты', error.message);
        }
    };

    const add = async () => {
        if (!name.trim()) {
            alert('Введите способ оплаты');
            return;
        }

        try {
            await createPaymentMethod({ payment_method: name.trim() });
            setName('');
            load();
        } catch (error) {
            onError('Ошибка добавления способа оплаты', error.message);
        }
    };

    const edit = (paymentMethod) => {
        const paymentMethodId = paymentMethod.ID_payment_method || paymentMethod.id_payment_method || paymentMethod.ID_PAYMENT_METHOD;
        const originalMethod = paymentMethod.payment_method;
        setEditId(paymentMethodId);
        setValues({
            payment_method: originalMethod
        });
        setOldValues({
            payment_method: originalMethod
        });
    };

    const cancel = () => {
        setEditId(null);
        setValues({});
        setOldValues({});
    };

    const changed = () => {
        if (!editId) return false;
        return values.payment_method?.trim() !== oldValues.payment_method?.trim();
    };

    const save = async (id) => {
        if (!values.payment_method?.trim()) {
            alert('Введите способ оплаты');
            return;
        }

        try {
            await updatePaymentMethod(id, { payment_method: values.payment_method.trim() });
            setEditId(null);
            setValues({});
            setOldValues({});
            load();
        } catch (error) {
            onError('Ошибка обновления способа оплаты', error.message);
        }
    };

    const deleteItem = async (id, name) => {
        if (window.confirm(`Вы уверены, что хотите удалить способ оплаты "${name}"?`)) {
            try {
                await deletePaymentMethod(id);
                load();
            } catch (error) {
                onError('Ошибка удаления способа оплаты', error.message);
            }
        }
    };

    return (
        <div className="admin-management">
            <h2 className="admin-section-title">Способы оплаты</h2>
            
            <div className="admin-form-row">
                <div className="admin-form-group">
                    <label htmlFor="new-payment">Способ оплаты:</label>
                    <input
                        id="new-payment"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Введите способ оплаты"
                        onKeyPress={(e) => e.key === 'Enter' && add()}
                    />
                </div>
                <button className="admin-btn" onClick={add}>
                    Добавить
                </button>
            </div>

            {paymentMethods.length === 0 ? (
                <div className="empty-message">Способы оплаты не найдены</div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Способ оплаты</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paymentMethods.map(paymentMethod => {
                            const paymentMethodId = paymentMethod.ID_payment_method || paymentMethod.id_payment_method || paymentMethod.ID_PAYMENT_METHOD;
                            return (
                                <tr key={paymentMethodId}>
                                    <td>{paymentMethodId}</td>
                                    <td>
                                        {editId === paymentMethodId ? (
                                            <input
                                                type="text"
                                                value={values.payment_method || ''}
                                                onChange={(e) => setValues({ payment_method: e.target.value })}
                                                onKeyPress={(e) => e.key === 'Enter' && save(paymentMethodId)}
                                            />
                                        ) : (
                                            paymentMethod.payment_method
                                        )}
                                    </td>
                                    <td className="actions-cell">
                                        {editId === paymentMethodId ? (
                                            <>
                                                <button
                                                    className="admin-btn admin-btn-secondary"
                                                    onClick={() => save(paymentMethodId)}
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
                                            <>
                                                <button
                                                    className="admin-btn admin-btn-secondary"
                                                    onClick={() => edit(paymentMethod)}
                                                >
                                                    Редактировать
                                                </button>
                                                <button
                                                    className="admin-btn admin-btn-danger"
                                                    onClick={() => deleteItem(paymentMethodId, paymentMethod.payment_method)}
                                                >
                                                    Удалить
                                                </button>
                                            </>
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

export default PaymentMethods;

