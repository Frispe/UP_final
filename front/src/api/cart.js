const API_URL = 'http://localhost:3001/api/cart';

export async function clear(userId) {
    const response = await fetch(`${API_URL}?user_id=${userId}`, {
        method: 'DELETE',
    });
    
    if (!response.ok) {
        const text = await response.text();
        try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.error || 'Ошибка при очистке корзины');
        } catch (e) {
            throw new Error(text || 'Ошибка при очистке корзины');
        }
    }
    
    const text = await response.text();
    if (!text || text.trim().length === 0) {
        return null;
    }
    
    try {
        return JSON.parse(text);
    } catch (e) {
        throw new Error('Неверный формат ответа от сервера');
    }
}

export async function add(userId, productId, quantity = 1) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json',},
        body: JSON.stringify({
            user_id: userId,
            product_ID: productId,
            quantity: quantity
        }),
    });
    if (!response.ok) {
        const text = await response.text();
        try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.error || 'Ошибка при добавлении товара в корзину');
        } catch (e) {
            throw new Error(text || 'Ошибка при добавлении товара в корзину');
        }
    }
    const text = await response.text();
    if (!text || text.trim().length === 0) {
        return null;
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        throw new Error('Неверный формат ответа от сервера');
    }
}

export async function load(userId) {
    const url = `${API_URL}?user_id=${userId}`;
    const response = await fetch(url);
    
    if (!response.ok) {
        const text = await response.text();
        try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.error || 'Ошибка при получении корзины');
        } catch (e) {
            throw new Error(text || 'Ошибка при получении корзины');
        }
    }
    const text = await response.text();
    if (!text || text.trim().length === 0) {
        return [];
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        throw new Error('Неверный формат ответа от сервера');
    }
}

export async function remove(userId, productId) {
    const response = await fetch(`${API_URL}/${productId}?user_id=${userId}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const text = await response.text();
        try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.error || 'Ошибка при удалении товара из корзины');
        } catch (e) {
            throw new Error(text || 'Ошибка при удалении товара из корзины');
        }
    }
    const text = await response.text();
    if (!text || text.trim().length === 0) {
        return null;
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        throw new Error('Неверный формат ответа от сервера');
    }
}

export async function update(userId, productId, quantity) {
    const response = await fetch(`${API_URL}/${productId}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json',},
        body: JSON.stringify({
            user_id: userId,
            quantity: quantity
        }),
    });
    if (!response.ok) {
        const text = await response.text();
        try {
            const errorData = JSON.parse(text);
            throw new Error(errorData.error || 'Ошибка при обновлении корзины');
        } catch (e) {
            throw new Error(text || 'Ошибка при обновлении корзины');
        }
    }
    const text = await response.text();
    if (!text || text.trim().length === 0) {
        return null;
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        throw new Error('Неверный формат ответа от сервера');
    }
}
