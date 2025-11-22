import './Reg.css';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useState, useContext } from 'react';
import { AuthContext } from './AuthContext';

function Reg() {
    const navigate = useNavigate();
    const { register } = useContext(AuthContext);
    
    const [data, setData] = useState({
        login: '',
        email: '',
        password: '',
        phone: ''
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const change = (e) => {
        const { name, value } = e.target;
        
        let val = value;
        if (name === 'phone') {
            val = value.replace(/\D/g, '');
        }
        
        setData(prev => ({
            ...prev,
            [name]: val
        }));
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // проверка всех полей формы перед отправкой
    const validate = () => {
        const errs = {};

        if (!data.login.trim()) {
            errs.login = 'Логин обязателен для заполнения';
        }

        if (!data.email.trim()) {
            errs.email = 'Email обязателен для заполнения';
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(data.email)) {
                errs.email = 'Введите корректный email';
            }
        }

        if (!data.password.trim()) {
            errs.password = 'Пароль обязателен для заполнения';
        } else if (data.password.length < 4) {
            errs.password = 'Пароль должен содержать минимум 4 символа';
        }

        // проверка телефона если он указан
        if (data.phone.trim()) {
            const phoneRegex = /^\d+$/;
            const phoneValue = data.phone.trim();
            if (!phoneRegex.test(phoneValue)) {
                errs.phone = 'Телефон должен содержать только цифры';
            } else if (phoneValue.length !== 11) {
                errs.phone = 'Телефон должен содержать 11 цифр';
            }
        }

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    // отправка данных регистрации на сервер
    const submit = async (e) => {
        e.preventDefault();
        setErrors({});

        if (!validate()) {
            return;
        }

        try {
            setLoading(true);
            await register({
                login: data.login.trim(),
                email: data.email.trim(),
                password: data.password,
                phone: data.phone.trim() || null
            });
            navigate('/');
        } catch (e) {
            const msg = e.message || 'Ошибка регистрации';
            if (msg.includes('телефон')) {
                setErrors({ phone: msg });
            } else {
                setErrors({ general: msg });
            }
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="register-page"> 
            <section className="register-content">
                <div className="register-form-cont">
                    <h2 className="register-title">Регистрация</h2>
                    <form className="register-form" onSubmit={submit}>
                        <div className="form-group">
                            <label htmlFor="login">Логин:</label>
                            <input type="text" name="login" id="login" placeholder="Введите логин" value={data.login}onChange={change}required disabled={loading}/>
                            {errors.login && (
                                <span className="field-error">{errors.login}</span>
                            )}
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email:</label>
                            <input type="email" name="email" id="email" placeholder="Введите email" value={data.email}onChange={change}required disabled={loading}/>
                            {errors.email && (
                                <span className="field-error">{errors.email}</span>
                            )}
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Пароль:</label>
                            <input type="password" name="password" id="password" placeholder="Введите пароль" value={data.password}onChange={change}required disabled={loading}/>
                            {errors.password && (
                                <span className="field-error">{errors.password}</span>
                            )}
                        </div>
                        <div className="form-group">
                            <label htmlFor="phone">Телефон:</label>
                            <input type="tel" name="phone" id="phone" placeholder="Введите телефон (необязательно)" value={data.phone}onChange={change}disabled={loading}/>
                            {errors.phone && (
                                <span className="field-error">{errors.phone}</span>
                            )}
                        </div>
                        {errors.general && (
                            <div className="error-message">
                                {errors.general}
                            </div>
                        )}
                        <button type="submit" className="register-btn" disabled={loading}>
                            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
                        </button>
                        <div className="login-link">
                            <span>Уже есть аккаунт? Тогда войди....</span>
                            <button type="button" className="link-button"onClick={() => navigate('/login')}>
                                Войти
                            </button>
                        </div>
                    </form>
                </div>
            </section>
            
            <Footer />
        </div>
    );
}

export default Reg;

