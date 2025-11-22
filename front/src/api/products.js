const API_URL = 'http://localhost:3001/api/products';

export async function updateProduct(id, productData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при обновлении товара' }));
        throw new Error(errorData.error || 'Ошибка при обновлении товара');
    }
    return await response.json();
}

export async function getProductById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении товара');
    }
    return await response.json();
}

export async function createProduct(productData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при создании товара' }));
        throw new Error(errorData.error || 'Ошибка при создании товара');
    }
    return await response.json();
}

export async function getProducts(categoryId = null, minPrice = null, maxPrice = null) {
    let url = API_URL;
    const params = [];
    
    if (categoryId) params.push(`category_id=${categoryId}`);
    if (minPrice) params.push(`min_price=${minPrice}`);
    if (maxPrice) params.push(`max_price=${maxPrice}`);
    
    if (params.length > 0) {
        url += '?' + params.join('&');
    }
    
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Ошибка при получении товаров');
    }
    return await response.json();
}

export async function deleteProduct(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Ошибка при удалении товара' }));
        throw new Error(errorData.error || 'Ошибка при удалении товара');
    }
    return await response.json();
}
