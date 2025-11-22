import { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import './AdminPanel.css';

function Categories({ onError }) {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [editId, setEditId] = useState(null);
    const [values, setValues] = useState({});
    const [oldValues, setOldValues] = useState({});

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        try {
            const data = await getCategories();
            setCategories(data);
        } catch (error) {
            onError('Ошибка загрузки категорий', error.message);
        }
    };

    const add = async () => {
        if (!name.trim()) {
            alert('Введите название категории');
            return;
        }

        try {
            await createCategory({ category_name: name.trim() });
            setName('');
            load();
        } catch (error) {
            onError('Ошибка добавления категории', error.message);
        }
    };

    const edit = (category) => {
        const categoryId = category.ID_category || category.id_category || category.ID_CATEGORY;
        const originalName = category.category_name;
        setEditId(categoryId);
        setValues({
            category_name: originalName
        });
        setOldValues({
            category_name: originalName
        });
    };

    const cancel = () => {
        setEditId(null);
        setValues({});
        setOldValues({});
    };

    const changed = () => {
        if (!editId) return false;
        return values.category_name?.trim() !== oldValues.category_name?.trim();
    };

    const save = async (id) => {
        if (!values.category_name?.trim()) {
            alert('Введите название категории');
            return;
        }

        try {
            await updateCategory(id, { category_name: values.category_name.trim() });
            setEditId(null);
            setValues({});
            setOldValues({});
            load();
        } catch (error) {
            onError('Ошибка обновления категории', error.message);
        }
    };

    const deleteItem = async (id, name) => {
        if (window.confirm(`Вы уверены, что хотите удалить категорию "${name}"?`)) {
            try {
                await deleteCategory(id);
                load();
            } catch (error) {
                onError('Ошибка удаления категории', error.message);
            }
        }
    };

    return (
        <div className="admin-management">
            <h2 className="admin-section-title">Категории</h2>
            
            <div className="admin-form-row">
                <div className="admin-form-group">
                    <label htmlFor="new-category">Название категории:</label>
                    <input
                        id="new-category"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Введите название категории"
                        onKeyPress={(e) => e.key === 'Enter' && add()}
                    />
                </div>
                <button className="admin-btn" onClick={add}>
                    Добавить
                </button>
            </div>

            {categories.length === 0 ? (
                <div className="empty-message">Категории не найдены</div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map(category => {
                            const categoryId = category.ID_category || category.id_category || category.ID_CATEGORY;
                            return (
                                <tr key={categoryId}>
                                    <td>{categoryId}</td>
                                    <td>
                                        {editId === categoryId ? (
                                            <input type="text" value={values.category_name || ''} onChange={(e) => setValues({ category_name: e.target.value })}
                                                onKeyPress={(e) => e.key === 'Enter' && save(categoryId)}/>
                                        ) : (
                                            category.category_name
                                        )}
                                    </td>
                                    <td className="actions-cell">
                                        {editId === categoryId ? (
                                            <>
                                                <button className="admin-btn admin-btn-secondary" onClick={() => save(categoryId)} disabled={!changed()}>
                                                    Сохранить
                                                </button>
                                                <button className="admin-btn admin-btn-secondary" onClick={cancel}>
                                                    Отмена
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button className="admin-btn admin-btn-secondary" onClick={() => edit(category)}>
                                                    Редактировать
                                                </button>
                                                <button className="admin-btn admin-btn-danger" onClick={() => deleteItem(categoryId, category.category_name)}>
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

export default Categories;

