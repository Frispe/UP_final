import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './Catalog.css';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import FilterCat from './FilterCat';
import FilterPr from './FilterPr';
import Pagination from './Pagination';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';

function Catalog() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCats, setSelectedCats] = useState([]);
    const [price, setPrice] = useState({ min: '', max: '' });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const perPage = 9;

    // загрузка всех товаров и категорий
    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const [data, cats] = await Promise.all([
                    getProducts(),
                    getCategories()
                ]);
                
                // обработка данных товаров
                const list = data.map(product => {
                    const productId = product.Product_ID || product.product_ID || product.product_id;
                    const categoryId = product.category_id || product.category_ID;
                    return {
                        ...product,
                        product_id: Number(productId) || 0,
                        Product_ID: Number(productId) || 0,
                        category_id: Number(categoryId) || 0
                    };
                }).filter(product => product.product_id > 0);
                
                const catsList = cats.map(category => ({
                    ...category,
                    id_category: Number(category.ID_category || category.id_category)
                }));
                
                setProducts(list);
                setCategories(catsList);
                
                // проверка параметра категории из url
                const categoryParam = searchParams.get('category');
                if (categoryParam) {
                    const categoryId = Number(categoryParam);
                    if (!isNaN(categoryId)) {
                        setSelectedCats([categoryId]);
                    }
                }
                
                setError(null);
            } catch (err) {
                console.error('Error loading data:', err);
                setError(err.message);
                navigate('/error', {
                    state: {
                        error: 'Не удалось загрузить данные каталога',
                        details: err.message
                    }
                });
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [navigate, searchParams]);

    // изменение выбранных категорий
    const changeCat = (categoryIds) => {
        const ids = categoryIds.map(id => Number(id));
        setSelectedCats(ids);
    };

    // изменение диапазона цен
    const changePrice = (min, max) => {
        setPrice({ min, max });
    };

    useEffect(() => {
        setPage(1);
    }, [selectedCats, price]);

    // фильтрация товаров по категориям и цене
    const filtered = products.filter(product => {
        const productCategoryId = Number(product.category_id);
        const categoryMatch = selectedCats.length === 0 || selectedCats.includes(productCategoryId);
        const productPrice = parseFloat(product.price);
        const minPriceMatch = !price.min || productPrice >= parseFloat(price.min);
        const maxPriceMatch = !price.max || productPrice <= parseFloat(price.max);
        return categoryMatch && minPriceMatch && maxPriceMatch;
    });

    const totalPages = Math.ceil(filtered.length / perPage);
    const startIndex = (page - 1) * perPage;
    const endIndex = startIndex + perPage;
    const current = filtered.slice(startIndex, endIndex);

    // переключение страницы с прокруткой вверх
    const changePage = (pageNum) => {
        setPage(pageNum);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) {
        return <div className="loading">Загрузка...</div>;
    }

    if (error) {
        return null;
    }

    return (
        <div className="catalog-page">
            <section className="catalog-header">
                <h1>Каталог товаров</h1>
            </section>
            
            <section className="catalog-content">
                <aside className="filters-sidebar">
                    <FilterCat categories={categories} selectedCategories={selectedCats} onCategoryChange={changeCat}/>
                    <FilterPr  priceRange={price} onPriceChange={changePrice}/>
                </aside>
                
                <div className="catalog-products">
                    <div className="products-grid">
                        {filtered.length === 0 ? (
                            <div className="no-products">Товары не найдены</div>
                        ) : (
                            current.map(product => {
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
                            })
                        )}
                    </div>
                    
                    {filtered.length > 0 && totalPages > 1 && (
                        <Pagination currentPage={page} totalPages={totalPages} onPageChange={changePage}/>
                    )}
                </div>
            </section>
            <Footer />
        </div>
    );
}

export default Catalog;

