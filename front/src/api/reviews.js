const API_URL = 'http://localhost:3001/api/products';

export async function deleteReview(productId, userId) {
    const response = await fetch(`${API_URL}/${productId}/reviews?user_id=${userId}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при удалении отзыва' }));
        throw new Error(errorData.error || 'Ошибка при удалении отзыва');
    }
    return await response.json();
}

export async function createReview(productId, userId, reviewData) {
    const response = await fetch(`${API_URL}/${productId}/reviews`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: userId,
            ...reviewData
        }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при создании отзыва' }));
        throw new Error(errorData.error || 'Ошибка при создании отзыва');
    }
    return await response.json();
}

export async function getProductReviews(productId) {
    const response = await fetch(`${API_URL}/${productId}/reviews`);
    if (!response.ok) {
        throw new Error('Ошибка при получении отзывов');
    }
    return await response.json();
}

export async function updateReview(productId, userId, reviewData) {
    const response = await fetch(`${API_URL}/${productId}/reviews`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: userId,
            ...reviewData
        }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при обновлении отзыва' }));
        throw new Error(errorData.error || 'Ошибка при обновлении отзыва');
    }
    return await response.json();
}
