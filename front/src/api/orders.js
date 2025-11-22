const API_URL = 'http://localhost:3001/api/orders';

export async function deleteOrder(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Ошибка при удалении заказа');
    }
    return await response.json();
}

export async function getOrderById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении заказа');
    }
    return await response.json();
}

export async function createOrder(orderData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при создании заказа' }));
        throw new Error(errorData.error || 'Ошибка при создании заказа');
    }
    return await response.json();
}

export async function getOrders(userId = null) {
    const url = userId ? `${API_URL}?user_id=${userId}` : API_URL;
    const response = await fetch(url);
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при получении заказов' }));
        throw new Error(errorData.error || 'Ошибка при получении заказов');
    }
    return await response.json();
}

export async function updateOrder(id, orderData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при обновлении заказа' }));
        throw new Error(errorData.error || 'Ошибка при обновлении заказа');
    }
    return await response.json();
}
