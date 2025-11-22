import { useState, useEffect } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products';
import { getCategories } from '../api/categories';
import './AdminPanel.css';

function Products({ onError }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [editId, setEditId] = useState(null);
    const [values, setValues] = useState({});
    const [oldValues, setOldValues] = useState({});
    
    const [newItem, setNewItem] = useState({
        name: '',
        category_id: '',
        price: '',
        description: '',
        img: '',
        product_discount: '0'
    });

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        try {
            const [productsData, categoriesData] = await Promise.all([
                getProducts(),
                getCategories()
            ]);
            setProducts(productsData);
            setCategories(categoriesData);
        } catch (error) {
            onError('Ошибка загрузки данных', error.message);
        }
    };

    const getCategoryName = (categoryId) => {
        const category = categories.find(c => {
            const cId = c.ID_category || c.id_category || c.ID_CATEGORY;
            return cId === categoryId;
        });
        return category ? category.category_name : 'Неизвестно';
    };

    const add = async () => {
        if (!newItem.name.trim()) {
            alert('Введите название товара');
            return;
        }
        if (!newItem.category_id) {
            alert('Выберите категорию');
            return;
        }
        if (!newItem.price || parseFloat(newItem.price) < 0) {
            alert('Введите корректную цену');
            return;
        }

        try {
            await createProduct({
                name: newItem.name.trim(),
                category_id: Number(newItem.category_id),
                price: parseFloat(newItem.price),
                description: newItem.description.trim() || null,
                img: newItem.img.trim() || null,
                product_discount: parseInt(newItem.product_discount) || 0
            });
            
            setNewItem({
                name: '',
                category_id: '',
                price: '',
                description: '',
                img: '',
                product_discount: '0'
            });
            load();
        } catch (error) {
            onError('Ошибка добавления товара', error.message);
        }
    };

    const edit = (product) => {
        const productId = product.Product_ID || product.product_id || product.Product_ID;
        const originalData = {
            name: product.name,
            category_id: (product.category_id || product.Category_ID || product.category_ID).toString(),
            price: product.price.toString(),
            description: product.description || '',
            img: product.img || '',
            product_discount: (product.product_discount || 0).toString()
        };
        setEditId(productId);
        setValues({ ...originalData });
        setOldValues({ ...originalData });
    };

    const cancel = () => {
        setEditId(null);
        setValues({});
        setOldValues({});
    };

    const changed = () => {
        if (!editId) return false;
        return (
            values.name?.trim() !== oldValues.name?.trim() ||
            values.category_id !== oldValues.category_id ||
            values.price !== oldValues.price ||
            (values.description || '').trim() !== (oldValues.description || '').trim() ||
            (values.img || '').trim() !== (oldValues.img || '').trim() ||
            values.product_discount !== oldValues.product_discount
        );
    };

    const save = async (id) => {
        if (!values.name?.trim()) {
            alert('Введите название товара');
            return;
        }
        if (!values.category_id) {
            alert('Выберите категорию');
            return;
        }
        if (!values.price || parseFloat(values.price) < 0) {
            alert('Введите корректную цену');
            return;
        }

        try {
            await updateProduct(id, {
                name: values.name.trim(),
                category_id: Number(values.category_id),
                price: parseFloat(values.price),
                description: values.description.trim() || null,
                img: values.img.trim() || null,
                product_discount: parseInt(values.product_discount) || 0
            });
            
            setEditId(null);
            setValues({});
            setOldValues({});
            load();
        } catch (error) {
            onError('Ошибка обновления товара', error.message);
        }
    };

    const deleteItem = async (id, name) => {
        if (window.confirm(`Вы уверены, что хотите удалить товар "${name}"?`)) {
            try {
                await deleteProduct(id);
                load();
            } catch (error) {
                onError('Ошибка удаления товара', error.message);
            }
        }
    };

    return (
        <div className="admin-management">
            <h2 className="admin-section-title">Товары</h2>
            
            <div className="admin-form-row">
                <div className="admin-form-group">
                    <label htmlFor="new-name">Название:</label>
                    <input
                        id="new-name"
                        type="text"
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                        placeholder="Название товара"
                    />
                </div>
                <div className="admin-form-group">
                    <label htmlFor="new-category">Категория:</label>
                    <select
                        id="new-category"
                        value={newItem.category_id}
                        onChange={(e) => setNewItem({ ...newItem, category_id: e.target.value })}
                    >
                        <option value="">Выберите категорию</option>
                        {categories.map(cat => {
                            const catId = cat.ID_category || cat.id_category || cat.ID_CATEGORY;
                            return (
                                <option key={catId} value={catId}>
                                    {cat.category_name}
                                </option>
                            );
                        })}
                    </select>
                </div>
                <div className="admin-form-group">
                    <label htmlFor="new-price">Цена:</label>
                    <input
                        id="new-price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={newItem.price}
                        onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                        placeholder="0.00"
                    />
                </div>
                <div className="admin-form-group">
                    <label htmlFor="new-discount">Скидка (%):</label>
                    <input
                        id="new-discount"
                        type="number"
                        min="0"
                        max="100"
                        value={newItem.product_discount}
                        onChange={(e) => setNewItem({ ...newItem, product_discount: e.target.value })}
                        placeholder="0"
                    />
                </div>
                <div className="admin-form-group">
                    <label htmlFor="new-img">Изображение (URL):</label>
                    <input
                        id="new-img"
                        type="text"
                        value={newItem.img}
                        onChange={(e) => setNewItem({ ...newItem, img: e.target.value })}
                        placeholder="URL изображения"
                    />
                </div>
                <div className="admin-form-group">
                    <label htmlFor="new-description">Описание:</label>
                    <input
                        id="new-description"
                        type="text"
                        value={newItem.description}
                        onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                        placeholder="Описание товара"
                    />
                </div>
                <button className="admin-btn" onClick={add}>
                    Добавить
                </button>
            </div>

            {products.length === 0 ? (
                <div className="empty-message">Товары не найдены</div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Категория</th>
                            <th>Цена</th>
                            <th>Скидка</th>
                            <th>Изображение</th>
                            <th>Описание</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => {
                            const productId = product.Product_ID || product.product_id || product.Product_ID;
                            const categoryId = product.category_id || product.Category_ID || product.category_ID;
                            return (
                                <tr key={productId}>
                                    <td>{productId}</td>
                                    <td>
                                        {editId === productId ? (
                                            <input
                                                type="text"
                                                value={values.name || ''}
                                                onChange={(e) => setValues({ ...values, name: e.target.value })}
                                            />
                                        ) : (
                                            product.name
                                        )}
                                    </td>
                                    <td>
                                        {editId === productId ? (
                                            <select
                                                value={values.category_id || ''}
                                                onChange={(e) => setValues({ ...values, category_id: e.target.value })}
                                            >
                                                {categories.map(cat => {
                                                    const catId = cat.ID_category || cat.id_category || cat.ID_CATEGORY;
                                                    return (
                                                        <option key={catId} value={catId}>
                                                            {cat.category_name}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        ) : (
                                            getCategoryName(categoryId)
                                        )}
                                    </td>
                                    <td>
                                        {editId === productId ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={values.price || ''}
                                                onChange={(e) => setValues({ ...values, price: e.target.value })}
                                            />
                                        ) : (
                                            `${product.price} ₽`
                                        )}
                                    </td>
                                    <td>
                                        {editId === productId ? (
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={values.product_discount || '0'}
                                                onChange={(e) => setValues({ ...values, product_discount: e.target.value })}
                                            />
                                        ) : (
                                            `${product.product_discount || 0}%`
                                        )}
                                    </td>
                                    <td>
                                        {editId === productId ? (
                                            <input
                                                type="text"
                                                value={values.img || ''}
                                                onChange={(e) => setValues({ ...values, img: e.target.value })}
                                                placeholder="URL"
                                            />
                                        ) : (
                                            product.img ? (
                                                <a href={product.img} target="_blank" rel="noopener noreferrer">
                                                    Просмотр
                                                </a>
                                            ) : (
                                                'Нет'
                                            )
                                        )}
                                    </td>
                                    <td>
                                        {editId === productId ? (
                                            <input
                                                type="text"
                                                value={values.description || ''}
                                                onChange={(e) => setValues({ ...values, description: e.target.value })}
                                                placeholder="Описание"
                                            />
                                        ) : (
                                            product.description || 'Нет'
                                        )}
                                    </td>
                                    <td className="actions-cell">
                                        {editId === productId ? (
                                            <>
                                                <button
                                                    className="admin-btn admin-btn-secondary"
                                                    onClick={() => save(productId)}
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
                                                    onClick={() => edit(product)}
                                                >
                                                    Редактировать
                                                </button>
                                                <button
                                                    className="admin-btn admin-btn-danger"
                                                    onClick={() => deleteItem(productId, product.name)}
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

export default Products;

