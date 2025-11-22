import './Login.css';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useState, useContext } from 'react';
import { AuthContext } from './AuthContext';

function Login() {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // обработка отправки формы входа
    const submit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!email.trim()) {
            setError('Введите email');
            return;
        }
        
        if (!password.trim()) {
            setError('Введите пароль');
            return;
        }
        
        // проверка формата email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Введите корректный email');
            return;
        }
        
        try {
            setLoading(true);
            await login(email, password);
            navigate('/');
        } catch (e) {
            const errorMessage = e.message || 'Ошибка авторизации';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="login-page"> 
            <section className="login-content">
                <div className="login-form-cont">
                    <h2 className="login-title">Вход</h2>
                    <form className="login-form" onSubmit={submit}>
                        <div className="form-group">
                            <label htmlFor="email">Email:</label>
                            <input  type="email"  name="email"  id="email"  placeholder="Введите Ваш email"  value={email} onChange={(e) => setEmail(e.target.value)}  required  disabled={loading}/>
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Пароль:</label>
                            <input type="password" name="password" id="password" placeholder="Введите Ваш пароль" value={password}onChange={(e) => setPassword(e.target.value)} required disabled={loading}/>
                        </div>
                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}
                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? 'Вход...' : 'Войти'}
                        </button>
                        <div className="register-link">
                            <span>Нет аккаунта? Значит надо -</span>
                            <button type="button" className="link-button"onClick={() => navigate('/register')}>
                                Зарегистрироваться
                            </button>
                        </div>
                    </form>
                </div>
            </section>
            
            <Footer />
        </div>
    );
}

export default Login;


