const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

// Проверка подключения
pool.on('connect', () => {
    console.log('Подключение к PostgreSQL установлено');
});

pool.on('error', (err) => {
    console.error('Ошибка подключения к PostgreSQL:', err);
});

//Авторизация====================================================================================
//================================================================================================

// POST /api/auth/login - авторизация пользователя
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Необходимы поля: email и password' });
        }
        
        // Ищем пользователя по email
        const result = await pool.query(
            `SELECT 
                u.ID_user,
                u.role_ID,
                u.personal_discount,
                u.login,
                u.email,
                u.password,
                u.phone,
                r.role_name
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            WHERE u.email = $1`,
            [email]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        const user = result.rows[0];
        
        // сравнение паролей
        if (user.password !== password) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        // данные пользователя без пароля
        const userData = {
            ID_user: user.ID_user || user.id_user,
            email: user.email,
            login: user.login,
            phone: user.phone,
            role_name: user.role_name,
            role_ID: user.role_ID || user.role_id,
            personal_discount: user.personal_discount
        };
        
        res.json(userData);
    } catch (error) {
        console.error('Ошибка авторизации:', error);
        res.status(500).json({ error: error.message });
    }
});

//регистрация нового пользователя
app.post('/api/auth/register', async (req, res) => {
    try {
        const { login, email, password, phone } = req.body;
        
        if (!login || !email || !password) {
            return res.status(400).json({ error: 'Необходимы поля: login, email, password' });
        }
        
        //  формат email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Некорректный формат email' });
        }
        
        // ID роли "user"
        const roleResult = await pool.query(
            `SELECT ID_role FROM Role 
            WHERE LOWER(role_name) = LOWER('user')
            LIMIT 1`
        );
        
        if (roleResult.rows.length === 0) {
            return res.status(500).json({ error: 'Роль пользователя не найдена в системе. Обратитесь к администратору.' });
        }
        
        //  ID роли, учитывая возможные варианты названия поля
        const userRoleId = roleResult.rows[0].ID_role || roleResult.rows[0].id_role || roleResult.rows[0].ID_ROLE;
        
        if (!userRoleId) {
            return res.status(500).json({ error: 'Не удалось определить ID роли пользователя' });
        }
        
        // создание нового пользователя
        const result = await pool.query(
            `INSERT INTO Users (role_ID, login, password, email, phone, personal_discount)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING ID_user, role_ID, login, email, phone, personal_discount`,
            [userRoleId, login, password, email || null, phone || null, 0]
        );
        
        // данные роли для ответа
        const roleData = await pool.query(
            `SELECT role_name FROM Role WHERE ID_role = $1`,
            [userRoleId]
        );
        
        const userData = {
            ...result.rows[0],
            role_name: roleData.rows[0].role_name
        };
        
        res.status(201).json(userData);
    } catch (error) {
        console.error('Ошибка регистрации:', error);
        if (error.code === '23505') {
            if (error.constraint === 'users_login_key') {
                return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
            }
            if (error.constraint === 'users_email_key') {
                return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

// ТОВАРЫ =============================================================================
//======================================================================================

// получить все товары 
app.get('/api/products', async (req, res) => {
    try {
        const { category_id, min_price, max_price } = req.query;
        let query = `
            SELECT 
                p.Product_ID,
                p.category_id,
                p.name,
                p.price,
                p.description,
                p.img,
                p.product_discount,
                c.category_name
            FROM Products p
            JOIN Categories c ON p.category_id = c.ID_category
            WHERE 1=1
        `;
        
        const params = [];
        let paramIndex = 1;
        
        if (category_id) {
            query += ` AND p.category_id = $${paramIndex++}`;
            params.push(category_id);
        }
        
        if (min_price) {
            query += ` AND p.price >= $${paramIndex++}`;
            params.push(min_price);
        }
        
        if (max_price) {
            query += ` AND p.price <= $${paramIndex++}`;
            params.push(max_price);
        }
        
        query += ' ORDER BY p.Product_ID';
        
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения товаров:', error);
        res.status(500).json({ error: error.message });
    }
});

// получить товар по ID_______________________________________________________________________________________________
app.get('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            `SELECT 
                p.Product_ID,
                p.category_id,
                p.name,
                p.price,
                p.description,
                p.img,
                p.product_discount,
                c.category_name
            FROM Products p
            JOIN Categories c ON p.category_id = c.ID_category
            WHERE p.Product_ID = $1`,
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения товара:', error);
        res.status(500).json({ error: error.message });
    }
});

// создать товар _______________________________________________________________________________________________
app.post('/api/products', async (req, res) => {
    try {
        const { category_id, name, price, description, img, product_discount } = req.body;
        
        if (!category_id || !name || price === undefined) {
            return res.status(400).json({ error: 'Необходимы поля: category_id, name, price' });
        }
        
        const result = await pool.query(
            `INSERT INTO Products (category_id, name, price, description, img, product_discount)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [category_id, name, price, description || null, img || null, product_discount || 0]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания товара:', error);
        if (error.code === '23503') {
            if (error.constraint === 'products_category_id_fkey') {
                return res.status(400).json({ error: 'Категория с указанным ID не найдена' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

// обновить товар _______________________________________________________________________________________________
app.put('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { category_id, name, price, description, img, product_discount } = req.body;
        
        let query = 'UPDATE Products SET ';
        const updates = [];
        const params = [];
        let paramIndex = 1;
        
        if (category_id !== undefined) {
            updates.push(`category_id = $${paramIndex++}`);
            params.push(category_id);
        }
        if (name !== undefined) {
            updates.push(`name = $${paramIndex++}`);
            params.push(name);
        }
        if (price !== undefined) {
            updates.push(`price = $${paramIndex++}`);
            params.push(price);
        }
        if (description !== undefined) {
            updates.push(`description = $${paramIndex++}`);
            params.push(description);
        }
        if (img !== undefined) {
            updates.push(`img = $${paramIndex++}`);
            params.push(img);
        }
        if (product_discount !== undefined) {
            updates.push(`product_discount = $${paramIndex++}`);
            params.push(product_discount);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет полей для обновления' });
        }
        
        query += updates.join(', ') + ` WHERE Product_ID = $${paramIndex} RETURNING *`;
        params.push(id);
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления товара:', error);
        if (error.code === '23503') {
            if (error.constraint === 'products_category_id_fkey') {
                return res.status(400).json({ error: 'Категория с указанным ID не найдена' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//удалить товар _______________________________________________________________________________________________
app.delete('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Products WHERE Product_ID = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json({ message: 'Товар удален', product: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления товара:', error);
        res.status(500).json({ error: error.message });
    }
});

// Категории ==============================================================================
//=========================================================================================

//получить все категории_______________________________________________________________________________________________
app.get('/api/categories', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Categories ORDER BY ID_category'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения категорий:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить категорию по ID_______________________________________________________________________________________________
app.get('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM Categories WHERE ID_category = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения категории:', error);
        res.status(500).json({ error: error.message });
    }
});

// создать категорию_______________________________________________________________________________________________
app.post('/api/categories', async (req, res) => {
    try {
        const { category_name } = req.body;
        
        if (!category_name) {
            return res.status(400).json({ error: 'Необходимо поле: category_name' });
        }
        
        const result = await pool.query(
            'INSERT INTO Categories (category_name) VALUES ($1) RETURNING *',
            [category_name]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания категории:', error);
        res.status(500).json({ error: error.message });
    }
});

//обновить категорию_______________________________________________________________________________________________
app.put('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { category_name } = req.body;
        
        if (!category_name) {
            return res.status(400).json({ error: 'Необходимо поле: category_name' });
        }
        
        const result = await pool.query(
            'UPDATE Categories SET category_name = $1 WHERE ID_category = $2 RETURNING *',
            [category_name, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления категории:', error);
        res.status(500).json({ error: error.message });
    }
});

// удалить категорию_______________________________________________________________________________________________
app.delete('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Categories WHERE ID_category = $1 RETURNING *', [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json({ message: 'Категория удалена', category: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления категории:', error);
        if (error.code === '23503') {
            if (error.constraint === 'products_category_id_fkey') {
                return res.status(400).json({ error: 'Невозможно удалить категорию, так как в ней есть товары' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

// КОРЗИНА ==============================================================================
//=========================================================================================

// функция для проверки, является ли пользователь админом------------------------------------------------------------------
const isAdmin = async (userId) => {
    try {
        const result = await pool.query(
            `SELECT r.role_name 
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            WHERE u.ID_user = $1`,
            [userId]
        );
        
        if (result.rows.length === 0) return false;
        
        const roleName = result.rows[0].role_name.toLowerCase();
        return roleName === 'admin';
    } catch (error) {
        console.error('Ошибка проверки роли:', error);
        return false;
    }
};

//получить корзину текущего пользователя-------------------------------------------------
app.get('/api/cart', async (req, res) => {
    try {
        const { user_id } = req.query;
        
        if (!user_id) {
            return res.status(400).json({ error: 'Необходим параметр: user_id' });
        }
        // является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может использовать корзину' });
        }
        
        const result = await pool.query(
            `SELECT 
                c.ID_cart,
                c.user_ID,
                c.product_ID,
                c.quantity,
                p.name,
                p.price,
                p.img,
                p.product_discount,
                p.description,
                cat.category_name
            FROM Cart c
            JOIN Products p ON c.product_ID = p.Product_ID
            JOIN Categories cat ON p.category_id = cat.ID_category
            WHERE c.user_ID = $1
            ORDER BY c.ID_cart`,
            [user_id]
        );
        
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

//добавить товар в корзину-------------------------------------------------
app.post('/api/cart', async (req, res) => {
    try {
        const { user_id, product_ID, quantity } = req.body;
        
        if (!user_id || !product_ID) {
            return res.status(400).json({ error: 'Необходимы поля: user_id, product_ID' });
        }
        
        // является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может добавлять товары в корзину' });
        }
        
        const qty = quantity || 1;
        
        // Проверяем, есть ли уже такой товар в корзине
        const existingItem = await pool.query(
            'SELECT ID_cart, quantity FROM Cart WHERE user_ID = $1 AND product_ID = $2',
            [user_id, product_ID]
        );
        
        if (existingItem.rows.length > 0) {
            // Увеличиваем количество
            const newQuantity = existingItem.rows[0].quantity + qty;
            const cartId = existingItem.rows[0].ID_cart || existingItem.rows[0].id_cart || existingItem.rows[0].ID_CART;
            
            const result = await pool.query(
                'UPDATE Cart SET quantity = $1 WHERE ID_cart = $2 RETURNING *',
                [newQuantity, cartId]
            );
            
            if (result.rows.length === 0 || !result.rows[0]) {
                const selectResult = await pool.query(
                    'SELECT * FROM Cart WHERE ID_cart = $1',
                    [cartId]
                );
                if (selectResult.rows.length > 0) {
                    return res.json(selectResult.rows[0]);
                }
                return res.status(500).json({ error: 'Ошибка обновления корзины' });
            }
            
            return res.json(result.rows[0]);
        } else {
            // добавление новыого товара
            const result = await pool.query(
                'INSERT INTO Cart (user_ID, product_ID, quantity) VALUES ($1, $2, $3) RETURNING *',
                [user_id, product_ID, qty]
            );
            return res.status(201).json(result.rows[0]);
        }
    } catch (error) {
        console.error('Ошибка добавления товара в корзину:', error);
        if (error.code === '23503') {
            if (error.constraint === 'cart_user_id_fkey') {
                return res.status(400).json({ error: 'Пользователь с указанным ID не найден' });
            }
            if (error.constraint === 'cart_product_id_fkey') {
                return res.status(400).json({ error: 'Товар с указанным ID не найден' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//обновить количество товара в корзине-------------------------------------------------
app.put('/api/cart/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const { user_id, quantity } = req.body;
        
        if (!user_id || quantity === undefined) {
            return res.status(400).json({ error: 'Необходимы поля: user_id, quantity' });
        }
        
        // Проверяем, является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может изменять корзину' });
        }
        
        if (quantity <= 0) {
            // Если количество <= 0, удаляем товар из корзины
            const result = await pool.query(
                'DELETE FROM Cart WHERE user_ID = $1 AND product_ID = $2 RETURNING *',
                [user_id, productId]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Товар не найден в корзине' });
            }
            
            return res.json({ message: 'Товар удален из корзины', item: result.rows[0] });
        }
        
        const result = await pool.query(
            'UPDATE Cart SET quantity = $1 WHERE user_ID = $2 AND product_ID = $3 RETURNING *',
            [quantity, user_id, productId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден в корзине' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

//удалить товар из корзины-------------------------------------------------
app.delete('/api/cart/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const { user_id } = req.query;
        
        if (!user_id) {
            return res.status(400).json({ error: 'Необходим параметр: user_id' });
        }
        
        // Проверяем, является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может удалять товары из корзины' });
        }
        
        const result = await pool.query(
            'DELETE FROM Cart WHERE user_ID = $1 AND product_ID = $2 RETURNING *',
            [user_id, productId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден в корзине' });
        }
        
        res.json({ message: 'Товар удален из корзины', item: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления товара из корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

//очистить всю корзину-------------------------------------------------
app.delete('/api/cart', async (req, res) => {
    try {
        const { user_id } = req.query;
        
        if (!user_id) {
            return res.status(400).json({ error: 'Необходим параметр: user_id' });
        }
        
        // Проверяем, является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может очищать корзину' });
        }
        
        const result = await pool.query(
            'DELETE FROM Cart WHERE user_ID = $1 RETURNING *',
            [user_id]
        );
        
        res.json({ message: 'Корзина очищена', deletedItems: result.rows });
    } catch (error) {
        console.error('Ошибка очистки корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

// ОТЗЫВЫ ==============================================================================
//=========================================================================================

//получить все отзывы по товару-------------------------------------------------
app.get('/api/products/:productId/reviews', async (req, res) => {
    try {
        const { productId } = req.params;
        
        const result = await pool.query(
            `SELECT 
                pr.ID_product_review,
                pr.user_ID,
                pr.product_ID,
                pr.rating,
                pr.review_text,
                pr.review_date,
                u.login,
                u.email
            FROM Product_reviews pr
            JOIN Users u ON pr.user_ID = u.ID_user
            WHERE pr.product_ID = $1
            ORDER BY pr.review_date DESC`,
            [productId]
        );
        
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения отзывов:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать отзыв на товар-------------------------------------------------
app.post('/api/products/:productId/reviews', async (req, res) => {
    try {
        const { productId } = req.params;
        const { user_id, rating, review_text } = req.body;
        
        if (!user_id || !rating) {
            return res.status(400).json({ error: 'Необходимы поля: user_id, rating' });
        }
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Рейтинг должен быть от 1 до 5' });
        }
        
        // Проверяем, является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может оставлять отзывы' });
        }
        
        // Проверяем, есть ли уже отзыв от этого пользователя
        const existingReview = await pool.query(
            'SELECT ID_product_review FROM Product_reviews WHERE user_ID = $1 AND product_ID = $2',
            [user_id, productId]
        );
        
        if (existingReview.rows.length > 0) {
            // Обновляем существующий отзыв
            const result = await pool.query(
                `UPDATE Product_reviews 
                SET rating = $1, review_text = $2, review_date = CURRENT_TIMESTAMP
                WHERE ID_product_review = $3
                RETURNING *`,
                [rating, review_text || null, existingReview.rows[0].ID_product_review]
            );
            return res.json(result.rows[0]);
        } else {
            // Создаем новый отзыв
            const result = await pool.query(
                `INSERT INTO Product_reviews (user_ID, product_ID, rating, review_text)
                VALUES ($1, $2, $3, $4)
                RETURNING *`,
                [user_id, productId, rating, review_text || null]
            );
            return res.status(201).json(result.rows[0]);
        }
    } catch (error) {
        console.error('Ошибка создания отзыва:', error);
        if (error.code === '23503') {
            if (error.constraint === 'product_reviews_user_id_fkey') {
                return res.status(400).json({ error: 'Пользователь с указанным ID не найден' });
            }
            if (error.constraint === 'product_reviews_product_id_fkey') {
                return res.status(400).json({ error: 'Товар с указанным ID не найден' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//обновить свой отзыв-------------------------------------------------
app.put('/api/products/:productId/reviews', async (req, res) => {
    try {
        const { productId } = req.params;
        const { user_id, rating, review_text } = req.body;
        
        if (!user_id || !rating) {
            return res.status(400).json({ error: 'Необходимы поля: user_id, rating' });
        }
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Рейтинг должен быть от 1 до 5' });
        }
        
        // Проверяем, является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может обновлять отзывы' });
        }
        
        const result = await pool.query(
            `UPDATE Product_reviews 
            SET rating = $1, review_text = $2, review_date = CURRENT_TIMESTAMP
            WHERE user_ID = $3 AND product_ID = $4
            RETURNING *`,
            [rating, review_text || null, user_id, productId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Отзыв не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления отзыва:', error);
        res.status(500).json({ error: error.message });
    }
});

//удалить свой отзыв-------------------------------------------------
app.delete('/api/products/:productId/reviews', async (req, res) => {
    try {
        const { productId } = req.params;
        const { user_id } = req.query;
        
        if (!user_id) {
            return res.status(400).json({ error: 'Необходим параметр: user_id' });
        }
        
        // Проверяем, является ли пользователь админом
        const adminCheck = await isAdmin(user_id);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может удалять отзывы' });
        }
        
        const result = await pool.query(
            'DELETE FROM Product_reviews WHERE user_ID = $1 AND product_ID = $2 RETURNING *',
            [user_id, productId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Отзыв не найден' });
        }
        
        res.json({ message: 'Отзыв удален', review: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления отзыва:', error);
        res.status(500).json({ error: error.message });
    }
});

//Пользователи===============================================================
//=====================================================

//получить всех пользователей-------------------------------------------------
app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT 
                u.ID_user,
                u.role_ID,
                u.personal_discount,
                u.login,
                u.email,
                u.phone,
                r.role_name
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            ORDER BY u.ID_user`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения пользователей:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить данные текущего пользователя-------------------------------------------------
app.get('/api/users/me', async (req, res) => {
    try {
        const { user_id } = req.query;
        
        if (!user_id) {
            return res.status(400).json({ error: 'Необходим параметр: user_id' });
        }
        
        const result = await pool.query(
            `SELECT 
                u.ID_user,
                u.role_ID,
                u.personal_discount,
                u.login,
                u.email,
                u.phone,
                r.role_name
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            WHERE u.ID_user = $1`,
            [user_id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения данных пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить пользователя по ID-------------------------------------------------
app.get('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            `SELECT 
                u.ID_user,
                u.role_ID,
                u.personal_discount,
                u.login,
                u.email,
                u.phone,
                r.role_name
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            WHERE u.ID_user = $1`,
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

//обновить данные текущего пользователя-------------------------------------------------
app.put('/api/users/me', async (req, res) => {
    try {
        const { user_id, login, email, phone } = req.body;
        
        if (!user_id) {
            return res.status(400).json({ error: 'Необходимо поле: user_id' });
        }
        
        let query = 'UPDATE Users SET ';
        const updates = [];
        const params = [];
        let paramIndex = 1;
        
        if (login !== undefined) {
            updates.push(`login = $${paramIndex++}`);
            params.push(login);
        }
        if (email !== undefined) {
            updates.push(`email = $${paramIndex++}`);
            params.push(email);
        }
        if (phone !== undefined) {
            updates.push(`phone = $${paramIndex++}`);
            params.push(phone);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет полей для обновления' });
        }
        
        query += updates.join(', ') + ` WHERE ID_user = $${paramIndex} RETURNING *`;
        params.push(user_id);
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        // Получаем данные роли для ответа
        const roleData = await pool.query(
            `SELECT role_name FROM Role WHERE ID_role = $1`,
            [result.rows[0].role_ID]
        );
        
        const userData = {
            ...result.rows[0],
            role_name: roleData.rows.length > 0 ? roleData.rows[0].role_name : null
        };
        
        res.json(userData);
    } catch (error) {
        console.error('Ошибка обновления пользователя:', error);
        if (error.code === '23505') {
            if (error.constraint === 'users_login_key') {
                return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
            }
            if (error.constraint === 'users_email_key') {
                return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//изменить пароль текущего пользователя-------------------------------------------------
app.put('/api/users/me/password', async (req, res) => {
    try {
        const { user_id, oldPassword, newPassword } = req.body;
        
        if (!user_id || !oldPassword || !newPassword) {
            return res.status(400).json({ error: 'Необходимы поля: user_id, oldPassword, newPassword' });
        }
        
        // Проверяем старый пароль
        const userResult = await pool.query(
            'SELECT password FROM Users WHERE ID_user = $1',
            [user_id]
        );
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        if (userResult.rows[0].password !== oldPassword) {
            return res.status(401).json({ error: 'Неверный старый пароль' });
        }
        
        // Обновляем пароль
        const result = await pool.query(
            'UPDATE Users SET password = $1 WHERE ID_user = $2 RETURNING ID_user, login, email',
            [newPassword, user_id]
        );
        
        res.json({ message: 'Пароль успешно изменен', user: result.rows[0] });
    } catch (error) {
        console.error('Ошибка изменения пароля:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать пользователя-------------------------------------------------
app.post('/api/users', async (req, res) => {
    try {
        const { role_ID, personal_discount, login, password, email, phone } = req.body;
        
        if (!role_ID || !login || !password || !email) {
            return res.status(400).json({ error: 'Необходимы поля: role_ID, login, password, email' });
        }
        
        const result = await pool.query(
            `INSERT INTO Users (role_ID, personal_discount, login, password, email, phone)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [role_ID, personal_discount || 0, login, password, email, phone || null]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания пользователя:', error);
        if (error.code === '23505') {
            if (error.constraint === 'users_login_key') {
                return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
            }
            if (error.constraint === 'users_email_key') {
                return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//обновить пользователя-------------------------------------------------
app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { role_ID, personal_discount, login, email, password, phone } = req.body;
        
        let query = 'UPDATE Users SET ';
        const updates = [];
        const params = [];
        let paramIndex = 1;
        
        if (role_ID !== undefined) {
            updates.push(`role_ID = $${paramIndex++}`);
            params.push(role_ID);
        }
        if (personal_discount !== undefined) {
            updates.push(`personal_discount = $${paramIndex++}`);
            params.push(personal_discount);
        }
        if (login !== undefined) {
            updates.push(`login = $${paramIndex++}`);
            params.push(login);
        }
        if (email !== undefined) {
            updates.push(`email = $${paramIndex++}`);
            params.push(email);
        }
        if (password !== undefined) {
            updates.push(`password = $${paramIndex++}`);
            params.push(password);
        }
        if (phone !== undefined) {
            updates.push(`phone = $${paramIndex++}`);
            params.push(phone);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет полей для обновления' });
        }
        
        query += updates.join(', ') + ` WHERE ID_user = $${paramIndex} RETURNING *`;
        params.push(id);
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления пользователя:', error);
        if (error.code === '23505') {
            if (error.constraint === 'users_login_key') {
                return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
            }
            if (error.constraint === 'users_email_key') {
                return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            }
        }
        if (error.code === '23503') {
            if (error.constraint === 'users_role_id_fkey') {
                return res.status(400).json({ error: 'Роль с указанным ID не найдена' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//удалить пользователя-------------------------------------------------
app.delete('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Users WHERE ID_user = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json({ message: 'Пользователь удален', user: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

//Заказы=====================================================================
//=============================================================================

//получить все заказы-------------------------------------------------
app.get('/api/orders', async (req, res) => {
    try {
        const { user_id } = req.query;
        let query = `
            SELECT 
                o.ID_order,
                o.user_ID,
                o.order_status_ID,
                o.total_price,
                o.address,
                o.delivery_date,
                o.payment_method_ID,
                o.created_at,
                u.login as user_login,
                u.email as user_email,
                os.order_status,
                pm.payment_method
            FROM Orders o
            JOIN Users u ON o.user_ID = u.ID_user
            JOIN Order_status os ON o.order_status_ID = os.ID_order_status
            JOIN Payment_methods pm ON o.payment_method_ID = pm.ID_payment_method
        `;
        
        const params = [];
        if (user_id) {
            query += ' WHERE o.user_ID = $1';
            params.push(user_id);
        }
        
        query += ' ORDER BY o.created_at DESC';
        
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить заказ по ID-------------------------------------------------
app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const orderResult = await pool.query(
            `SELECT 
                o.ID_order,
                o.user_ID,
                o.order_status_ID,
                o.total_price,
                o.address,
                o.delivery_date,
                o.payment_method_ID,
                o.created_at,
                u.login as user_login,
                u.email as user_email,
                os.order_status,
                pm.payment_method
            FROM Orders o
            JOIN Users u ON o.user_ID = u.ID_user
            JOIN Order_status os ON o.order_status_ID = os.ID_order_status
            JOIN Payment_methods pm ON o.payment_method_ID = pm.ID_payment_method
            WHERE o.ID_order = $1`,
            [id]
        );
        
        if (orderResult.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        const productsResult = await pool.query(
            `SELECT 
                op.ID_order_products,
                op.product_ID,
                op.quantity,
                p.name as product_name,
                p.price as product_price,
                p.img as product_img,
                cat.category_name
            FROM Order_products op
            JOIN Products p ON op.product_ID = p.Product_ID
            JOIN Categories cat ON p.category_id = cat.ID_category
            WHERE op.order_ID = $1`,
            [id]
        );
        
        const order = orderResult.rows[0];
        order.products = productsResult.rows;
        
        res.json(order);
    } catch (error) {
        console.error('Ошибка получения заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать заказ-------------------------------------------------
app.post('/api/orders', async (req, res) => {
    try {
        const { user_ID, payment_method_ID, address, delivery_date } = req.body;
        
        if (!user_ID || !payment_method_ID || !address || !delivery_date) {
            return res.status(400).json({ error: 'Необходимы поля: user_ID, payment_method_ID, address, delivery_date' });
        }
        
        // Проверяем, является ли пользователь админом
        const adminCheck = await isAdmin(user_ID);
        if (adminCheck) {
            return res.status(403).json({ error: 'Администратор не может оформлять заказы' });
        }
        
        // Валидация даты доставки
        const deliveryDate = new Date(delivery_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        deliveryDate.setHours(0, 0, 0, 0);
        
        if (deliveryDate < today) {
            return res.status(400).json({ error: 'Дата доставки не может быть меньше текущей даты' });
        }
        
        // Проверка максимальной даты (не больше месяца от текущей даты)
        const maxDate = new Date(today);
        maxDate.setMonth(maxDate.getMonth() + 1);
        if (deliveryDate > maxDate) {
            return res.status(400).json({ error: 'Дата доставки не может быть больше текущей даты на месяц' });
        }
        
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            // Получаем товары из корзины пользователя
            const cartItems = await client.query(
                `SELECT 
                    c.product_ID,
                    c.quantity,
                    p.price,
                    p.product_discount
                FROM Cart c
                JOIN Products p ON c.product_ID = p.Product_ID
                WHERE c.user_ID = $1`,
                [user_ID]
            );
            
            if (cartItems.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(400).json({ error: 'Корзина пуста' });
            }
            
            // Получаем персональную скидку пользователя
            const userResult = await client.query(
                'SELECT personal_discount FROM Users WHERE ID_user = $1',
                [user_ID]
            );
            const personalDiscount = userResult.rows[0]?.personal_discount || 0;
            
            // Рассчитываем общую сумму с учетом скидок
            let totalPrice = 0;
            cartItems.rows.forEach(item => {
                const itemPrice = parseFloat(item.price);
                const productDiscount = parseFloat(item.product_discount) || 0;
                const priceWithProductDiscount = itemPrice * (1 - productDiscount / 100);
                const finalPrice = priceWithProductDiscount * (1 - personalDiscount / 100);
                totalPrice += finalPrice * parseInt(item.quantity);
            });
            
            // Получаем статус "В обработке" (обычно ID = 1)
            const statusResult = await client.query(
                `SELECT ID_order_status FROM Order_status 
                WHERE order_status = 'В обработке'
                ORDER BY ID_order_status
                LIMIT 1`
            );
            
            if (statusResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(500).json({ error: 'Статус заказа не найден в системе' });
            }
            
            // Пробуем разные варианты имени поля
            const orderStatusId = statusResult.rows[0].ID_order_status 
                || statusResult.rows[0].id_order_status 
                || statusResult.rows[0].ID_ORDER_STATUS;
            
            if (!orderStatusId) {
                await client.query('ROLLBACK');
                return res.status(500).json({ error: 'Не удалось определить ID статуса заказа' });
            }
            
            // Создаем заказ
            const orderResult = await client.query(
                `INSERT INTO Orders (user_ID, order_status_ID, total_price, payment_method_ID, address, delivery_date)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *`,
                [user_ID, orderStatusId, totalPrice.toFixed(2), payment_method_ID, address, delivery_date]
            );
            
            // Пробуем разные варианты имени поля ID_order
            const orderId = orderResult.rows[0].ID_order 
                || orderResult.rows[0].id_order 
                || orderResult.rows[0].ID_ORDER;
            
            if (!orderId) {
                await client.query('ROLLBACK');
                return res.status(500).json({ error: 'Не удалось определить ID созданного заказа' });
            }
            
            // Добавляем товары в заказ
            for (const item of cartItems.rows) {
                // Пробуем разные варианты имени поля product_ID
                const productId = item.product_ID 
                    || item.product_id 
                    || item.PRODUCT_ID;
                
                // Пробуем разные варианты имени поля quantity
                const quantity = item.quantity || item.QUANTITY;
                
                if (!productId) {
                    await client.query('ROLLBACK');
                    return res.status(500).json({ error: 'Ошибка при обработке товаров из корзины' });
                }
                
                await client.query(
                    'INSERT INTO Order_products (product_ID, order_ID, quantity) VALUES ($1, $2, $3)',
                    [productId, orderId, quantity]
                );
            }
            
            // Очищаем корзину
            await client.query('DELETE FROM Cart WHERE user_ID = $1', [user_ID]);
            
            await client.query('COMMIT');
            
            // Получаем полную информацию о заказе для ответа
            const fullOrderResult = await client.query(
                `SELECT 
                    o.ID_order,
                    o.user_ID,
                    o.order_status_ID,
                    o.total_price,
                    o.address,
                    o.delivery_date,
                    o.payment_method_ID,
                    o.created_at,
                    u.login as user_login,
                    os.order_status,
                    pm.payment_method
                FROM Orders o
                JOIN Users u ON o.user_ID = u.ID_user
                JOIN Order_status os ON o.order_status_ID = os.ID_order_status
                JOIN Payment_methods pm ON o.payment_method_ID = pm.ID_payment_method
                WHERE o.ID_order = $1`,
                [orderId]
            );
            
            res.status(201).json(fullOrderResult.rows[0]);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Ошибка создания заказа:', error);
        if (error.code === '23503') {
            if (error.constraint === 'orders_user_id_fkey') {
                return res.status(400).json({ error: 'Пользователь с указанным ID не найден' });
            }
            if (error.constraint === 'orders_payment_method_id_fkey') {
                return res.status(400).json({ error: 'Способ оплаты с указанным ID не найден' });
            }
            if (error.constraint === 'order_products_product_id_fkey') {
                return res.status(400).json({ error: 'Товар с указанным ID не найден' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//обновить статус заказа-------------------------------------------------
app.put('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status_ID, total_price } = req.body;
        
        let query = 'UPDATE Orders SET ';
        const updates = [];
        const params = [];
        let paramIndex = 1;
        
        if (order_status_ID !== undefined) {
            updates.push(`order_status_ID = $${paramIndex++}`);
            params.push(order_status_ID);
        }
        if (total_price !== undefined) {
            updates.push(`total_price = $${paramIndex++}`);
            params.push(total_price);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет полей для обновления' });
        }
        
        query += updates.join(', ') + ` WHERE ID_order = $${paramIndex} RETURNING *`;
        params.push(id);
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

//удалить заказ-------------------------------------------------
app.delete('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            // Удаляем товары заказа
            await client.query('DELETE FROM Order_products WHERE order_ID = $1', [id]);
            
            // Удаляем заказ
            const result = await client.query(
                'DELETE FROM Orders WHERE ID_order = $1 RETURNING *',
                [id]
            );
            
            if (result.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ error: 'Заказ не найден' });
            }
            
            await client.query('COMMIT');
            res.json({ message: 'Заказ удален', order: result.rows[0] });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Ошибка удаления заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

//Способы оплаты=============================================================
//==============================================================================

//получить все способы оплаты--------------------------------------------------------------------
app.get('/api/payment-methods', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Payment_methods ORDER BY ID_payment_method'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения способов оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить способ оплаты по ID--------------------------------------------------------------------
app.get('/api/payment-methods/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM Payment_methods WHERE ID_payment_method = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Способ оплаты не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения способа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать способ оплаты--------------------------------------------------------------------
app.post('/api/payment-methods', async (req, res) => {
    try {
        const { payment_method } = req.body;
        
        if (!payment_method) {
            return res.status(400).json({ error: 'Необходимо поле: payment_method' });
        }
        
        const result = await pool.query(
            'INSERT INTO Payment_methods (payment_method) VALUES ($1) RETURNING *',
            [payment_method]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания способа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//обновить способ оплаты--------------------------------------------------------------------
app.put('/api/payment-methods/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { payment_method } = req.body;
        
        if (!payment_method) {
            return res.status(400).json({ error: 'Необходимо поле: payment_method' });
        }
        
        const result = await pool.query(
            'UPDATE Payment_methods SET payment_method = $1 WHERE ID_payment_method = $2 RETURNING *',
            [payment_method, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Способ оплаты не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления способа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//удалить способ оплаты --------------------------------------------------------------------
app.delete('/api/payment-methods/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Payment_methods WHERE ID_payment_method = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Способ оплаты не найден' });
        }
        
        res.json({ message: 'Способ оплаты удален', payment_method: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления способа оплаты:', error);
        if (error.code === '23503') {
            if (error.constraint === 'orders_payment_method_id_fkey') {
                return res.status(400).json({ error: 'Невозможно удалить способ оплаты, так как он используется в заказах' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//Статусы заказов==========================================================
//=================================================================

//получить все статусы заказов--------------------------------------------------------------------
app.get('/api/order-statuses', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Order_status ORDER BY ID_order_status'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения статусов заказов:', error);
        res.status(500).json({ error: error.message });
    }
});

//Роли==========================================================
//=================================================================

//получить все роли--------------------------------------------------------------------
app.get('/api/roles', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Role ORDER BY ID_role'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения ролей:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить роль по ID--------------------------------------------------------------------
app.get('/api/roles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM Role WHERE ID_role = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Роль не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения роли:', error);
        res.status(500).json({ error: error.message });
    }
});

//запуск сервака
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});

