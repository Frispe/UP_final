const API_URL = 'http://localhost:3001/api/order-statuses';

export async function getOrderStatuses() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при получении статусов заказов' }));
        throw new Error(errorData.error || 'Ошибка при получении статусов заказов');
    }
    return await response.json();
}

