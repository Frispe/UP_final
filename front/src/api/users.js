const API_URL = 'http://localhost:3001/api/users';

export async function changePassword(userId, oldPassword, newPassword) {
    const response = await fetch(`${API_URL}/me/password`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: userId,
            oldPassword: oldPassword,
            newPassword: newPassword
        }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при изменении пароля' }));
        throw new Error(errorData.error || 'Ошибка при изменении пароля');
    }
    return await response.json();
}

export async function getUserById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении пользователя');
    }
    return await response.json();
}

export async function createUser(userData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при создании пользователя');
    }
    return await response.json();
}

export async function getUsers() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении пользователей');
    }
    return await response.json();
}

export async function updateCurrentUser(userId, userData) {
    const response = await fetch(`${API_URL}/me`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: userId,
            ...userData
        }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при обновлении данных пользователя' }));
        throw new Error(errorData.error || 'Ошибка при обновлении данных пользователя');
    }
    return await response.json();
}

export async function getCurrentUser(userId) {
    const response = await fetch(`${API_URL}/me?user_id=${userId}`);
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при получении данных пользователя' }));
        throw new Error(errorData.error || 'Ошибка при получении данных пользователя');
    }
    return await response.json();
}

export async function deleteUser(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Ошибка при удалении пользователя');
    }
    return await response.json();
}

export async function updateUser(id, userData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при обновлении пользователя');
    }
    return await response.json();
}
