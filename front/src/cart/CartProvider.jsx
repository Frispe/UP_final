import { useState, useEffect, useContext } from 'react';
import { CartContext } from './CartContext';
import { AuthContext } from '../auth/AuthContext';
import { load as loadCart, add as addItem, update as updateItem, remove as removeItem, clear as clearAll } from '../api/cart';

export const CartProvider = ({ children }) => {
    const { user, isAuthenticated } = useContext(AuthContext);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const load = async () => {
        if (!isAuthenticated || !user) {
            setItems([]);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            
            if (!userId || isNaN(userId)) {
                throw new Error('Неверный ID пользователя');
            }
            
            const cartData = await loadCart(userId);
            setItems(Array.isArray(cartData) ? cartData : []);
        } catch (err) {
            console.error('Ошибка загрузки корзины:', err);
            setError(err.message);
            setItems([]);
        } finally {
            setLoading(false);
        }
    };

    const add = async (productId, quantity = 1) => {
        if (!isAuthenticated || !user) {
            throw new Error('Необходима авторизация');
        }

        try {
            setError(null);
            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            const productIdNum = Number(productId);
            const quantityNum = Number(quantity);
            
            if (!userId || isNaN(userId)) {
                throw new Error('Неверный ID пользователя');
            }
            if (!productIdNum || isNaN(productIdNum)) {
                throw new Error('Неверный ID товара');
            }
            if (!quantityNum || isNaN(quantityNum) || quantityNum <= 0) {
                throw new Error('Неверное количество');
            }
            
            await addItem(userId, productIdNum, quantityNum);
            await load();
        } catch (err) {
            console.error('Ошибка добавления товара:', err);
            setError(err.message);
            throw err;
        }
    };

    const updateQuantity = async (productId, quantity) => {
        if (!isAuthenticated || !user) {
            throw new Error('Необходима авторизация');
        }

        try {
            setError(null);
            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            const productIdNum = Number(productId);
            const quantityNum = Number(quantity);
            
            if (!userId || isNaN(userId)) {
                throw new Error('Неверный ID пользователя');
            }
            if (!productIdNum || isNaN(productIdNum)) {
                throw new Error('Неверный ID товара');
            }
            if (!quantityNum || isNaN(quantityNum) || quantityNum <= 0) {
                throw new Error('Неверное количество');
            }
            
            await updateItem(userId, productIdNum, quantityNum);
            await load();
        } catch (err) {
            console.error('Ошибка обновления количества:', err);
            setError(err.message);
            throw err;
        }
    };

    const deleteItem = async (productId) => {
        if (!isAuthenticated || !user) {
            throw new Error('Необходима авторизация');
        }

        try {
            setError(null);
            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            const productIdNum = Number(productId);
            
            if (!userId || isNaN(userId)) {
                throw new Error('Неверный ID пользователя');
            }
            if (!productIdNum || isNaN(productIdNum)) {
                throw new Error('Неверный ID товара');
            }
            
            await removeItem(userId, productIdNum);
            await load();
        } catch (err) {
            console.error('Ошибка удаления товара:', err);
            setError(err.message);
            throw err;
        }
    };

    const clear = async () => {
        if (!isAuthenticated || !user) {
            return;
        }

        try {
            setError(null);
            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            
            if (!userId || isNaN(userId)) {
                throw new Error('Неверный ID пользователя');
            }
            
            await clearAll(userId);
            setItems([]);
        } catch (err) {
            console.error('Ошибка очистки корзины:', err);
            setError(err.message);
            throw err;
        }
    };

    const getTotal = () => {
        return items.reduce((total, item) => {
            const price = parseFloat(item.price) || 0;
            const quantity = parseInt(item.quantity) || 0;
            const productDiscount = parseFloat(item.product_discount) || 0;
            
            const priceWithDiscount = productDiscount > 0 
                ? price * (1 - productDiscount / 100)
                : price;
            
            return total + (priceWithDiscount * quantity);
        }, 0);
    };

    const getTotalQuantity = () => {
        return items.reduce((total, item) => {
            const quantity = parseInt(item.quantity) || 0;
            return total + quantity;
        }, 0);
    };

    useEffect(() => {
        if (isAuthenticated && user) {
            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            if (userId && !isNaN(userId)) {
                load();
            } else {
                setError('Неверный ID пользователя');
                setItems([]);
            }
        } else {
            setItems([]);
            setError(null);
        }
    }, [isAuthenticated, user?.ID_user, user?.id_user]);

    const value = {
        items,
        loading,
        error,
        load,
        add,
        updateQuantity,
        delete: deleteItem,
        clear,
        getTotal,
        getTotalQuantity
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

