import './Cart.css';
import Footer from '../components/Footer';
import { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from './CartContext';
import { AuthContext } from '../auth/AuthContext';
import { getPaymentMethods } from '../api/paymentMethods';
import { createOrder } from '../api/orders';

function Cart() {
    const { items, loading, error, updateQuantity, delete: deleteItem, getTotal, getTotalQuantity, clear } = useContext(CartContext);
    const { user, isAuthenticated, isAdmin } = useContext(AuthContext);
    const navigate = useNavigate();

    const [paymentMethods, setPaymentMethods] = useState([]);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [deliveryDate, setDeliveryDate] = useState('');
    const [loadingPaymentMethods, setLoadingPaymentMethods] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    const getMinDate = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today.toISOString().split('T')[0];
    };

    const getMaxDate = () => {
        const maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 1);
        return maxDate.toISOString().split('T')[0];
    };

    const personalDiscount = user?.personal_discount || 0;
    const totalSum = getTotal();
    const totalQuantity = getTotalQuantity();
    const totalWithPersonalDiscount = personalDiscount > 0 
        ? Math.round(totalSum * (1 - personalDiscount / 100))
        : totalSum;

    // проверка авторизации при открытии корзины
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    // загрузка способов оплаты
    useEffect(() => {
        const loadPaymentMethods = async () => {
            if (!isAuthenticated || items.length === 0) {
                return;
            }

            try {
                setLoadingPaymentMethods(true);
                const methods = await getPaymentMethods();
                setPaymentMethods(methods || []);
            } catch (err) {
                console.error('Ошибка загрузки способов оплаты:', err);
            } finally {
                setLoadingPaymentMethods(false);
            }
        };

        loadPaymentMethods();
    }, [isAuthenticated, items.length]);

    const handleQuantityChange = async (productId, newQuantity) => {
        if (newQuantity <= 0) {
            await deleteItem(productId);
        } else {
            await updateQuantity(productId, newQuantity);
        }
    };

    const handleIncrease = async (productId, currentQuantity) => {
        await handleQuantityChange(productId, currentQuantity + 1);
    };

    const handleDecrease = async (productId, currentQuantity) => {
        await handleQuantityChange(productId, currentQuantity - 1);
    };

    // проверка всех полей формы перед оформлением заказа
    const validateForm = () => {
        const errors = {};

        if (!selectedPaymentMethod) {
            errors.paymentMethod = 'Выберите способ оплаты';
        }

        if (!deliveryAddress || deliveryAddress.trim().length === 0) {
            errors.address = 'Введите адрес доставки';
        } else if (deliveryAddress.trim().length < 5) {
            errors.address = 'Адрес должен содержать минимум 5 символов';
        }

        // проверка даты доставки
        if (!deliveryDate) {
            errors.deliveryDate = 'Выберите дату доставки';
        } else {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const selectedDate = new Date(deliveryDate);
            selectedDate.setHours(0, 0, 0, 0);
            const maxDate = new Date(today);
            maxDate.setMonth(maxDate.getMonth() + 1);

            if (selectedDate < today) {
                errors.deliveryDate = 'Дата доставки не может быть меньше текущей даты';
            } else if (selectedDate > maxDate) {
                errors.deliveryDate = 'Дата доставки не может быть больше текущей даты на месяц';
            }
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // оформление заказа и отправка на сервер
    const handleCheckout = async () => {
        if (!isAuthenticated || !user) {
            navigate('/login');
            return;
        }

        if (items.length === 0) {
            alert('Корзина пуста');
            return;
        }

        if (!validateForm()) {
            return;
        }

        try {
            setIsSubmitting(true);
            setFormErrors({});

            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            if (!userId || isNaN(userId)) {
                throw new Error('Неверный ID пользователя');
            }

            const orderData = {
                user_ID: userId,
                payment_method_ID: Number(selectedPaymentMethod),
                address: deliveryAddress.trim(),
                delivery_date: deliveryDate
            };

            await createOrder(orderData);

            await clear();

            alert('Заказ успешно оформлен!');
            navigate('/profile');
        } catch (err) {
            console.error('Ошибка оформления заказа:', err);
            const errorMessage = err.message || 'Ошибка при оформлении заказа';
            alert(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isAuthenticated) {
        return null;
    }

    if (isAdmin) {
        return (
            <div className="cart-page">
                <section className="cart-content">
                    <div className="empty">
                        <p>Админы не могут добавлять товары в корзину((</p>
                    </div>
                </section>
                <Footer />
            </div>
        );
    }

    return (
        <div className="cart-page">
            <section className="cart-content">
                {loading ? (
                    <div className="empty">
                        <p>Загрузка корзины...</p>
                    </div>
                ) : error ? (
                    <div className="empty">
                        <p>Ошибка загрузки корзины: {error}</p>
                    </div>
                ) : items.length === 0 ? (
                    <div className="empty">
                        <p>Ваша корзина пуста</p>
                    </div>
                ) : (
                    <div className="cart-items">
                        {personalDiscount > 0 && (
                            <div className="personal-discount-info">
                                <span>У вас есть персональная скидка: {personalDiscount}%</span>
                            </div>
                        )}
                        
                        <div className="cart-items-header">
                            <span>Товар</span>
                            <span>Цена</span>
                            <span>Количество</span>
                            <span>Итого</span>
                            <span></span>
                        </div>
                        {items.map(item => {
                            const productId = Number(item.product_ID || item.Product_ID || item.product_id);
                            if (isNaN(productId) || productId <= 0) {
                                console.error('Неверный ID товара в корзине:', item);
                                return null;
                            }
                            const originalPrice = parseFloat(item.price) || 0;
                            const productDiscount = parseFloat(item.product_discount) || 0;
                            const hasProductDiscount = productDiscount > 0;
                            const discountedPrice = hasProductDiscount 
                                ? originalPrice * (1 - productDiscount / 100)
                                : originalPrice;
                            const quantity = parseInt(item.quantity) || 0;
                            const itemTotal = discountedPrice * quantity;
                            
                            return (
                                <div key={item.ID_cart || item.id_cart || `cart-item-${productId}`} className="cart-item">
                                    <span className="item-name">
                                        {item.name}
                                        {hasProductDiscount && (
                                            <span className="product-discount-badge">-{productDiscount}%</span>
                                        )}
                                    </span>
                                    <span className="item-price">
                                        {hasProductDiscount ? (
                                            <div className="price-with-discount">
                                                <span className="original-price-strike">{Math.round(originalPrice)} ₽</span>
                                                <span className="discounted-price">{Math.round(discountedPrice)} ₽</span>
                                            </div>
                                        ) : (
                                            <span>{Math.round(originalPrice)} ₽</span>
                                        )}
                                    </span>
                                    <span className="item-kolichestvo">
                                        <div className="quantity-controls-cart">
                                            <button 
                                                className="quantity-btn-cart" 
                                                onClick={() => handleDecrease(productId, quantity)}
                                            >-</button>
                                            <span className="quantity-number-cart">{quantity}</span>
                                            <button 
                                                className="quantity-btn-cart" 
                                                onClick={() => handleIncrease(productId, quantity)}
                                            >+</button>
                                        </div>
                                    </span>
                                    <span className="item-total">{Math.round(itemTotal)} ₽</span>
                                    <button 
                                        className="remove-btn"
                                        onClick={() => deleteItem(productId)}
                                    >Удалить</button>
                                </div>
                            );
                        })}
                        
                        <div className="summa">
                            <div className="total-quantity">
                                <strong>Всего товаров: {totalQuantity} шт.</strong>
                            </div>
                            <div className="total-summa">
                                <strong>Общая сумма: {Math.round(totalSum)} ₽</strong>
                            </div>
                            {personalDiscount > 0 && (
                                <div className="total-with-discount">
                                    <strong>С учетом скидки: {totalWithPersonalDiscount} ₽</strong>
                                </div>
                            )}
                            
                            <div className="checkout-section">
                                <h3 className="checkout-title">Оформление заказа</h3>
                                
                                <div className="checkout-form">
                                    <div className="form-group">
                                        <label htmlFor="payment-method" className="form-label">
                                            Способ оплаты
                                        </label>
                                        <select
                                            id="payment-method"
                                            className={`form-select ${formErrors.paymentMethod ? 'error' : ''}`}
                                            value={selectedPaymentMethod}
                                            onChange={(e) => {
                                                setSelectedPaymentMethod(e.target.value);
                                                if (formErrors.paymentMethod) {
                                                    setFormErrors({ ...formErrors, paymentMethod: '' });
                                                }
                                            }}
                                            disabled={loadingPaymentMethods || isSubmitting}
                                            required
                                        >
                                            <option value="">Выберите способ оплаты</option>
                                            {paymentMethods.map(method => {
                                                const methodId = method.ID_payment_method || method.id_payment_method || method.ID_PAYMENT_METHOD;
                                                return (
                                                    <option key={methodId} value={methodId}>
                                                        {method.payment_method}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                        {formErrors.paymentMethod && (
                                            <span className="error-message">{formErrors.paymentMethod}</span>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="delivery-address" className="form-label">
                                            Адрес доставки
                                        </label>
                                        <textarea
                                            id="delivery-address"
                                            className={`form-input ${formErrors.address ? 'error' : ''}`}
                                            value={deliveryAddress}
                                            onChange={(e) => {
                                                setDeliveryAddress(e.target.value);
                                                if (formErrors.address) {
                                                    setFormErrors({ ...formErrors, address: '' });
                                                }
                                            }}
                                            placeholder="Введите адрес доставки"
                                            rows="3"
                                            disabled={isSubmitting}
                                            required
                                        />
                                        {formErrors.address && (
                                            <span className="error-message">{formErrors.address}</span>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="delivery-date" className="form-label">
                                            Дата доставки
                                        </label>
                                        <input
                                            type="date"
                                            id="delivery-date"
                                            className={`form-input ${formErrors.deliveryDate ? 'error' : ''}`}
                                            value={deliveryDate}
                                            onChange={(e) => {
                                                setDeliveryDate(e.target.value);
                                                if (formErrors.deliveryDate) {
                                                    setFormErrors({ ...formErrors, deliveryDate: '' });
                                                }
                                            }}
                                            min={getMinDate()}
                                            max={getMaxDate()}
                                            disabled={isSubmitting}
                                            required
                                        />
                                        {formErrors.deliveryDate && (
                                            <span className="error-message">{formErrors.deliveryDate}</span>
                                        )}
                                    </div>
                                </div>

                                <button
                                    className="checkout-btn"
                                    onClick={handleCheckout}
                                    disabled={items.length === 0 || isSubmitting || loadingPaymentMethods}>
                                    {isSubmitting ? 'Оформление...' : 'Оформить заказ'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </section>
            
            <Footer />
        </div>
    );
}

export default Cart;

