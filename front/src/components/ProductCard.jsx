import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../cart/CartContext";
import { AuthContext } from "../auth/AuthContext";
import { getProductReviews } from "../api/reviews";
import "./ProductCard.css";

function ProductCard({ id, name, price, img, product_discount = 0 }) {
    const { add, updateQuantity, delete: deleteItem, items } = useContext(CartContext);
    const { isAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();
    const [averageRating, setAverageRating] = useState(null);
    
    const productId = Number(id);
    if (isNaN(productId) || productId <= 0) {
        console.error('Неверный ID товара в ProductCard:', id);
        return null;
    }
    
    const cartItem = items.find(item => {
        const itemProductId = Number(item.product_ID || item.Product_ID || item.product_id);
        return itemProductId === productId;
    });
    const quantity = cartItem ? parseInt(cartItem.quantity) || 0 : 0;

    const hasDiscount = product_discount > 0;
    const discountedPrice = hasDiscount ? Math.round(price * (1 - product_discount / 100)) : price;

    // загрузка и вычисление средней оценки товара
    useEffect(() => {
        const loadRating = async () => {
            try {
                const reviews = await getProductReviews(productId).catch(() => []);
                if (reviews && reviews.length > 0) {
                    const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
                    const avg = (sum / reviews.length).toFixed(1);
                    setAverageRating(avg);
                } else {
                    setAverageRating(null);
                }
            } catch (error) {
                setAverageRating(null);
            }
        };

        loadRating();
    }, [productId]);

    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            await add(productId, 1);
        } catch (error) {
            console.error('Ошибка добавления в корзину:', error);
        }
    };

    const handleIncrease = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            await add(productId, 1);
        } catch (error) {
            console.error('Ошибка увеличения количества:', error);
        }
    };

    const handleDecrease = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            if (quantity > 1) {
                await updateQuantity(productId, quantity - 1);
            } else {
                await deleteItem(productId);
            }
        } catch (error) {
            console.error('Ошибка уменьшения количества:', error);
        }
    };

    const handleCardClick = () => {
        navigate(`/product/${productId}`);
    };

    return (
        <div className="product-card">
            {hasDiscount && (
                <div className="discount-badge">-{product_discount}%</div>
            )}
            <img 
                src={img} 
                className="product-image" 
                alt={name}
                onClick={handleCardClick}
                style={{ cursor: 'pointer' }}
            />
            <h2 onClick={handleCardClick} style={{ cursor: 'pointer' }}>{name}</h2>
            <div className="card-info">
                {hasDiscount ? (
                    <div className="price-with-discount">
                        <p className="original-price">Цена: <span className="strikethrough">{price} ₽</span></p>
                        <p className="discount-price">{Math.round(discountedPrice)} ₽</p>
                    </div>
                ) : (
                    <p>Цена: {price} ₽</p>
                )}
                {averageRating !== null && (
                    <p className="product-rating-card">Оценка: {averageRating}</p>
                )}
                <div className="card-actions">
                    {quantity > 0 ? (
                        <div className="quantity-controls">
                            <button className="quantity-btn" onClick={handleIncrease}>+</button>
                            <span className="quantity-number">{quantity}</span>
                            <button className="quantity-btn" onClick={handleDecrease}>-</button>
                        </div>
                    ) : (
                        <button className="add-btn" onClick={handleAddToCart}>Добавить в корзину</button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductCard;


