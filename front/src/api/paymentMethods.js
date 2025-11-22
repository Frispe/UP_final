const API_URL = 'http://localhost:3001/api/payment-methods';

export async function updatePaymentMethod(id, paymentMethodData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentMethodData),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при обновлении способа оплаты' }));
        throw new Error(errorData.error || 'Ошибка при обновлении способа оплаты');
    }
    return await response.json();
}

export async function getPaymentMethodById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении способа оплаты');
    }
    return await response.json();
}

export async function deletePaymentMethod(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при удалении способа оплаты' }));
        throw new Error(errorData.error || 'Ошибка при удалении способа оплаты');
    }
    return await response.json();
}

export async function getPaymentMethods() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении способов оплаты');
    }
    return await response.json();
}

export async function createPaymentMethod(paymentMethodData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentMethodData),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при создании способа оплаты' }));
        throw new Error(errorData.error || 'Ошибка при создании способа оплаты');
    }
    return await response.json();
}
