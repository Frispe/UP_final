import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import { CartContext } from '../cart/CartContext';
import { AuthContext } from '../auth/AuthContext';
import { getProductById } from '../api/products';
import { getProductReviews, createReview, updateReview, deleteReview } from '../api/reviews';
import Footer from '../components/Footer';
import './Product.css';

function Product() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { add, items } = useContext(CartContext);
    const { user, isAuthenticated } = useContext(AuthContext);
    
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [rating, setRating] = useState('');
    const [text, setText] = useState('');
    const [initial, setInitial] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [err, setErr] = useState(null);

    const productId = Number(id);
    
    const cartItem = items.find(item => {
        const itemProductId = Number(item.product_ID || item.Product_ID || item.product_id);
        return itemProductId === productId && !isNaN(itemProductId);
    });
    const quantity = cartItem ? parseInt(cartItem.quantity) || 0 : 0;

    // загрузка данных товара и отзывов
    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                
                if (!productId || isNaN(productId) || productId <= 0) {
                    throw new Error('Неверный ID товара');
                }
                
                const [data, revs] = await Promise.all([
                    getProductById(productId),
                    getProductReviews(productId).catch(() => [])
                ]);
                
                setProduct(data);
                setReviews(revs || []);
            } catch (error) {
                console.error('Ошибка загрузки товара:', error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        if (productId && !isNaN(productId) && productId > 0) {
            load();
        } else {
            setError('Неверный ID товара');
            setLoading(false);
        }
    }, [productId]);

    // заполнение формы отзыва если пользователь уже оставлял отзыв
    useEffect(() => {
        if (isAuthenticated && user && reviews.length >= 0) {
            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            const userReview = reviews.find(review => {
                const reviewUserId = Number(review.user_ID || review.user_id || review.USER_ID);
                return reviewUserId === userId;
            });
            
            if (userReview) {
                const init = {
                    rating: String(userReview.rating),
                    review_text: userReview.review_text || ''
                };
                setRating(init.rating);
                setText(init.review_text);
                setInitial(init);
            } else {
                setRating('');
                setText('');
                setInitial(null);
            }
        } else if (!isAuthenticated) {
            setRating('');
            setText('');
            setInitial(null);
        }
    }, [isAuthenticated, user, reviews]);

    // добавление товара в корзину
    const addToCart = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            await add(productId, 1);
        } catch (error) {
            console.error('Ошибка добавления в корзину:', error);
            alert('Не удалось добавить товар в корзину');
        }
    };

    // вычисление средней оценки товара
    const calcAvg = () => {
        if (reviews.length === 0) return null;
        const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
        return (sum / reviews.length).toFixed(1);
    };

    const getRev = () => {
        if (!isAuthenticated || !user) return null;
        const uid = Number(user.ID_user || user.id_user || user.ID_USER);
        return reviews.find(review => {
            const revUid = Number(review.user_ID || review.user_id || review.USER_ID);
            return revUid === uid;
        });
    };

    const userReview = getRev();
    const hasRev = !!userReview;

    const hasChanges = () => {
        if (!hasRev || !initial) {
            return !!rating;
        }
        return (
            rating !== initial.rating ||
            text !== initial.review_text
        );
    };

    // перезагрузка отзывов после создания или обновления
    const loadRev = async () => {
        try {
            const revs = await getProductReviews(productId);
            setReviews(revs || []);
            
            if (isAuthenticated && user) {
                const uid = Number(user.ID_user || user.id_user || user.ID_USER);
                const rev = revs.find(r => {
                    const revUid = Number(r.user_ID || r.user_id || r.USER_ID);
                    return revUid === uid;
                });
                
                if (rev) {
                    const init = {
                        rating: String(rev.rating),
                        review_text: rev.review_text || ''
                    };
                    setRating(init.rating);
                    setText(init.review_text);
                    setInitial(init);
                } else {
                    setRating('');
                    setText('');
                    setInitial(null);
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки отзывов:', error);
        }
    };

    // отправка отзыва на сервер
    const submit = async (e) => {
        e.preventDefault();
        
        if (!isAuthenticated || !user) {
            navigate('/login');
            return;
        }

        if (!rating) {
            setErr('Выберите оценку');
            return;
        }

        const ratingNum = Number(rating);
        if (ratingNum < 1 || ratingNum > 5) {
            setErr('Оценка должна быть от 1 до 5');
            return;
        }

        try {
            setSubmitting(true);
            setErr(null);
            
            const uid = Number(user.ID_user || user.id_user || user.ID_USER);
            const data = {
                rating: ratingNum,
                review_text: text.trim() || null
            };

            if (hasRev) {
                await updateReview(productId, uid, data);
            } else {
                await createReview(productId, uid, data);
            }

            await loadRev();
        } catch (error) {
            console.error('Ошибка отправки отзыва:', error);
            setErr(error.message || 'Не удалось отправить отзыв');
        } finally {
            setSubmitting(false);
        }
    };

    const changeRating = (e) => {
        setRating(e.target.value);
        setErr(null);
    };

    const changeText = (e) => {
        setText(e.target.value);
        setErr(null);
    };

    const deleteRev = async () => {
        if (!isAuthenticated || !user || !hasRev) return;

        if (!window.confirm('Вы уверены, что хотите удалить свой отзыв?')) {
            return;
        }

        try {
            const uid = Number(user.ID_user || user.id_user || user.ID_USER);
            await deleteReview(productId, uid);
            
            setRating('');
            setText('');
            await loadRev();
        } catch (error) {
            console.error('Ошибка удаления отзыва:', error);
            alert('Не удалось удалить отзыв');
        }
    };

    if (loading) {
        return (
            <div className="product-page">
                <div className="loading-message">Загрузка товара...</div>
                <Footer />
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="product-page">
                <div className="error-message">
                    <h2>Товар не найден</h2>
                    <p>{error || 'Произошла ошибка при загрузке товара'}</p>
                    <button onClick={() => navigate('/catalog')} className="back-btn">
                        Вернуться в каталог
                    </button>
                </div>
                <Footer />
            </div>
        );
    }

    const disc = product.product_discount > 0;
    const discPrice = disc 
        ? Math.round(parseFloat(product.price) * (1 - product.product_discount / 100)) 
        : parseFloat(product.price);
    
    const avg = calcAvg();

    return (
        <div className="product-page">
            <div className="product-content">
                <button onClick={() => navigate(-1)} className="back-button">
                    Назад
                </button>
                
                <div className="product-details">
                    <div className="product-image-section">
                        {disc && (
                            <div className="discount-badge-large">-{product.product_discount}%</div>
                        )}
                        <img src={product.img} alt={product.name} className="product-main-image"/>
                    </div>
                    
                    <div className="product-info-section">
                        <h1 className="product-title">{product.name}</h1>
                        
                        {product.category_name && (
                            <p className="product-category">Категория: {product.category_name}</p>
                        )}
                        
                        {avg !== null && (
                            <p className="product-rating">Оценка: {avg}</p>
                        )}
                        
                        <div className="product-price-section">
                            {disc ? (
                                <div className="price-with-discount">
                                    <p className="original-price-large">
                                        <span className="strikethrough">{Math.round(parseFloat(product.price))} ₽</span>
                                    </p>
                                    <p className="discount-price-large">
                                        {discPrice} ₽
                                    </p>
                                </div>
                            ) : (
                                <p className="product-price-large">{Math.round(parseFloat(product.price))} ₽</p>
                            )}
                        </div>
                        
                        {product.description && (
                            <div className="product-description">
                                <h3>Описание</h3>
                                <p>{product.description}</p>
                            </div>
                        )}
                        
                        <div className="product-actions">
                            {quantity > 0 ? (
                                <div className="cart-status">
                                    <p>Товар уже в корзине ({quantity} шт.)</p>
                                    <button onClick={() => navigate('/cart')} className="go-to-cart-btn">
                                        Перейти в корзину
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    className="add-to-cart-btn"
                                    onClick={addToCart}
                                >
                                    Добавить в корзину
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                
                <div className="product-reviews-section">
                    <h2>Отзывы ({reviews.length})</h2>
                    
                    {isAuthenticated && (
                        <form className="review-form" onSubmit={submit}>
                            <div className="review-form-header">
                                <h3>{hasRev ? 'Редактировать отзыв' : 'Оставить отзыв'}</h3>
                            </div>
                            
                            <div className="review-form-fields">
                                <div className="review-form-group">
                                    <label htmlFor="review-rating">Оценка *</label>
                                    <select
                                        id="review-rating"
                                        value={rating}
                                        onChange={changeRating}
                                        required
                                        disabled={submitting}
                                        className="review-rating-select"
                                    >
                                        <option value="">Выберите оценку</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                        <option value="5">5</option>
                                    </select>
                                </div>
                                
                                <div className="review-form-group">
                                    <label htmlFor="review-text">Текст отзыва</label>
                                    <textarea
                                        id="review-text"
                                        value={text}
                                        onChange={changeText}
                                        placeholder="Опишите ваше мнение о товаре..."
                                        rows="4"
                                        disabled={submitting}
                                        className="review-textarea"
                                    />
                                </div>
                                
                                {err && (
                                    <div className="review-error-message">
                                        {err}
                                    </div>
                                )}
                                
                                <div className="review-form-actions">
                                    <button
                                        type="submit"
                                        disabled={submitting || !rating || (hasRev && !hasChanges())}
                                        className={`submit-review-btn ${hasRev && !hasChanges() ? 'disabled' : ''}`}
                                    >
                                        {submitting ? 'Отправка...' : (hasRev ? 'Обновить отзыв' : 'Отправить отзыв')}
                                    </button>
                                    
                                    {hasRev && (
                                        <button
                                            type="button"
                                            onClick={deleteRev}
                                            disabled={submitting}
                                            className="delete-review-btn"
                                        >
                                            Удалить отзыв
                                        </button>
                                    )}
                                </div>
                            </div>
                        </form>
                    )}
                    
                    {!isAuthenticated && (
                        <p className="review-login-prompt">
                            <a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>
                                Войдите
                            </a>, чтобы оставить отзыв
                        </p>
                    )}
                    
                    {reviews.length === 0 ? (
                        <p className="no-reviews">Пока нет отзывов. Будьте первым!</p>
                    ) : (
                        <div className="reviews-list">
                            {reviews.map(review => {
                                const revId = review.ID_product_review || review.id_product_review || review.ID_product_review;
                                const revUid = Number(review.user_ID || review.user_id || review.USER_ID);
                                const currUid = user ? Number(user.ID_user || user.id_user || user.ID_USER) : null;
                                const own = isAuthenticated && currUid === revUid;
                                
                                return (
                                    <div key={revId} className="review-item">
                                        <div className="review-header">
                                            <span className="review-author">{review.login || review.email || 'Аноним'}</span>
                                            <span className="review-rating">Оценка: {review.rating}</span>
                                            <span className="review-date">
                                                {review.review_date 
                                                    ? new Date(review.review_date).toLocaleDateString('ru-RU', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })
                                                    : ''}
                                            </span>
                                        </div>
                                        {review.review_text && (
                                            <p className="review-text">{review.review_text}</p>
                                        )}
                                        {own && (
                                            <div className="review-own-badge">
                                                Ваш отзыв
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            
            <Footer />
        </div>
    );
}

export default Product;

