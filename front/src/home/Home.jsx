import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import './Home.css';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';

function Home() {
    const navigate = useNavigate();
    const { theme } = useContext(ThemeContext);
    const [popularProducts, setPopularProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // загрузка товаров и категорий при открытии страницы
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [productsData, categoriesData] = await Promise.all([
                    getProducts(),
                    getCategories()
                ]);
                
                // выбор первых 4 товаров для отображения
                const firstFour = productsData.slice(0, 4).map(product => {
                    const productId = product.Product_ID || product.product_ID || product.product_id;
                    const categoryId = product.category_id || product.category_ID;
                    return {
                        ...product,
                        product_id: Number(productId) || 0,
                        Product_ID: Number(productId) || 0,
                        category_id: Number(categoryId) || 0
                    };
                }).filter(product => product.product_id > 0);
                
                // выбор первых 5 категорий
                const firstFiveCategories = categoriesData.slice(0, 5).map(category => {
                    const categoryId = category.ID_category || category.id_category;
                    return {
                        ...category,
                        id_category: Number(categoryId),
                        ID_category: Number(categoryId)
                    };
                });
                
                setPopularProducts(firstFour);
                setCategories(firstFiveCategories);
                setError(null);
            } catch (err) {
                console.error('Ошибка загрузки данных:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // переход в каталог с выбранной категорией
    const handleCategoryClick = (categoryId) => {
        navigate(`/catalog?category=${categoryId}`);
    };

    return (
        <div className="home-page">
            <div className="home-content">
                <section className="welcome-section">
                    <h1>Добро пожаловать в eto chaaay!</h1>
                    <p>У нас вы найдете лучшие сорта чая для всех ценителей.</p>
                </section>

                <section className="popular-products-section">
                    <h2>Популярные товары</h2>
                    {loading ? (
                        <div className="loading-message">Загрузка товаров...</div>
                    ) : error ? (
                        <div className="error-message">Ошибка загрузки товаров: {error}</div>
                    ) : popularProducts.length === 0 ? (
                        <div className="empty-message">Товары не найдены</div>
                    ) : (
                        <div className="products-grid">
                            {popularProducts.map(product => {
                                const productId = product.Product_ID || product.product_ID || product.product_id;
                                return (
                                    <ProductCard
                                        key={productId}
                                        id={Number(productId)}
                                        name={product.name}
                                        price={parseFloat(product.price) || 0}
                                        img={product.img}
                                        product_discount={product.product_discount || 0}
                                    />
                                );
                            })}
                        </div>
                    )}
                </section>
                <section className="categories-section">
                    <h2>Категории чая</h2>
                    {loading ? (
                        <div className="loading-message">Загрузка категорий...</div>
                    ) : error ? (
                        <div className="error-message">Ошибка загрузки категорий</div>
                    ) : categories.length === 0 ? (
                        <div className="empty-message">Категории не найдены</div>
                    ) : (
                        <div className="categories-buttons">
                            {categories.map(category => {
                                const categoryId = category.ID_category || category.id_category;
                                return (
                                    <button key={categoryId} className={`category-button category-button-${theme}`} 
                                    onClick={() => handleCategoryClick(categoryId)}>
                                        {category.category_name}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            <Footer />
        </div>
    );
}

export default Home;
