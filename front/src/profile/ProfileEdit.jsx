import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { getCurrentUser, updateCurrentUser, changePassword } from '../api/users';
import './Profile.css';

function ProfileEdit() {
    const { user, updateUser: updateUserContext } = useContext(AuthContext);
    const [initial, setInitial] = useState(null);
    const [data, setData] = useState({
        login: '',
        email: '',
        phone: ''
    });
    const [passData, setPassData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [changingPass, setChangingPass] = useState(false);
    const [error, setError] = useState(null);
    const [passError, setPassError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [passSuccess, setPassSuccess] = useState(false);

    // загрузка текущих данных пользователя для редактирования
    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError(null);

                if (!user) {
                    throw new Error('Пользователь не найден');
                }

                const userId = Number(user.ID_user || user.id_user || user.ID_USER);
                if (!userId || isNaN(userId)) {
                    throw new Error('Неверный ID пользователя');
                }

                const userData = await getCurrentUser(userId);
                const initialData = {
                    login: userData.login || '',
                    email: userData.email || '',
                    phone: userData.phone || ''
                };
                setInitial(initialData);
                setData(initialData);
            } catch (err) {
                console.error('Ошибка загрузки данных пользователя:', err);
                setError(err.message || 'Не удалось загрузить данные пользователя');
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [user]);

    const hasChanges = () => {
        if (!initial) return false;
        return (
            data.login !== initial.login ||
            data.email !== initial.email ||
            data.phone !== (initial.phone || '')
        );
    };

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
        setSuccess(false);
        setError(null);
    };

    // проверка данных перед сохранением
    const validate = () => {
        if (!data.login.trim()) {
            setError('Логин не может быть пустым');
            return false;
        }
        if (!data.email.trim()) {
            setError('Email не может быть пустым');
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            setError('Некорректный формат email');
            return false;
        }
        // проверка телефона если он указан
        if (data.phone.trim()) {
            const phoneRegex = /^\d+$/;
            const phoneValue = data.phone.trim();
            if (!phoneRegex.test(phoneValue)) {
                setError('Телефон должен содержать только цифры');
                return false;
            } else if (phoneValue.length !== 11) {
                setError('Телефон должен содержать 11 цифр');
                return false;
            }
        }
        return true;
    };

    const submit = async (e) => {
        e.preventDefault();

        if (!hasChanges()) {
            return;
        }

        if (!validate()) {
            return;
        }

        try {
            setSubmitting(true);
            setError(null);
            setSuccess(false);

            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            const updateData = {
                login: data.login.trim(),
                email: data.email.trim(),
                phone: data.phone.trim() || null
            };

            const updated = await updateCurrentUser(userId, updateData);
            
            setInitial({
                login: updated.login || '',
                email: updated.email || '',
                phone: updated.phone || ''
            });

            if (updateUserContext) {
                updateUserContext({
                    login: updated.login,
                    email: updated.email,
                    phone: updated.phone,
                    role_name: updated.role_name || user.role_name
                });
            }

            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            console.error('Ошибка обновления данных:', err);
            setError(err.message || 'Не удалось обновить данные');
        } finally {
            setSubmitting(false);
        }
    };

    const validatePass = () => {
        if (!passData.oldPassword.trim()) {
            setPassError('Введите текущий пароль');
            return false;
        }
        if (!passData.newPassword.trim()) {
            setPassError('Введите новый пароль');
            return false;
        }
        if (passData.newPassword.length < 6) {
            setPassError('Новый пароль должен быть не менее 6 символов');
            return false;
        }
        if (passData.newPassword !== passData.confirmPassword) {
            setPassError('Пароли не совпадают');
            return false;
        }
        if (passData.oldPassword === passData.newPassword) {
            setPassError('Новый пароль должен отличаться от текущего');
            return false;
        }
        return true;
    };

    const submitPass = async (e) => {
        e.preventDefault();

        if (!validatePass()) {
            return;
        }

        try {
            setChangingPass(true);
            setPassError(null);
            setPassSuccess(false);

            const userId = Number(user.ID_user || user.id_user || user.ID_USER);
            await changePassword(userId, passData.oldPassword, passData.newPassword);

            setPassData({
                oldPassword: '',
                newPassword: '',
                confirmPassword: ''
            });

            setPassSuccess(true);
            setTimeout(() => setPassSuccess(false), 3000);
        } catch (err) {
            console.error('Ошибка изменения пароля:', err);
            setPassError(err.message || 'Не удалось изменить пароль');
        } finally {
            setChangingPass(false);
        }
    };

    const changePass = (e) => {
        const { name, value } = e.target;
        setPassData(prev => ({
            ...prev,
            [name]: value
        }));
        setPassSuccess(false);
        setPassError(null);
    };

    if (loading) {
        return (
            <div className="profile-section">
                <div className="loading-message">Загрузка данных...</div>
            </div>
        );
    }

    return (
        <div className="profile-section">
            <h2 className="section-title">Изменить данные</h2>
            <form className="edit-form" onSubmit={submit}>
                <div className="form-group">
                    <label htmlFor="login">Логин</label>
                    <input type="text" id="login" name="login" value={data.login} onChange={change} required disabled={submitting} className="form-input"/>
                </div>

                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input type="email" id="email" name="email" value={data.email} onChange={change} required disabled={submitting} className="form-input"/>
                </div>

                <div className="form-group">
                    <label htmlFor="phone">Телефон</label>
                    <input type="tel" id="phone" name="phone" value={data.phone} onChange={change} disabled={submitting} className="form-input" placeholder="Необязательное поле"/>
                </div>

                {error && (
                    <div className="form-error-message">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="form-success-message">
                        Данные успешно обновлены!
                    </div>
                )}

                <div className="form-actions">
                    <button
                        type="submit"
                        disabled={!hasChanges() || submitting}
                        className={`save-btn ${!hasChanges() ? 'disabled' : ''}`}
                    >
                        {submitting ? 'Сохранение...' : 'Сохранить'}
                    </button>
                </div>
            </form>

            <div className="password-section">
                <h3 className="password-section-title">Изменить пароль</h3>
                <form className="password-form" onSubmit={submitPass}>
                    <div className="form-group">
                        <label htmlFor="oldPassword">Текущий пароль</label>
                        <input type="password" id="oldPassword" name="oldPassword" value={passData.oldPassword} onChange={changePass} required disabled={changingPass} className="form-input"/>
                    </div>

                    <div className="form-group">
                        <label htmlFor="newPassword">Новый пароль</label>
                        <input type="password" id="newPassword" name="newPassword" value={passData.newPassword} onChange={changePass} required disabled={changingPass} className="form-input" minLength={6}/>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Подтвердите новый пароль</label>
                        <input type="password" id="confirmPassword" name="confirmPassword" value={passData.confirmPassword} onChange={changePass} required disabled={changingPass} className="form-input" minLength={6}/>
                    </div>

                    {passError && (
                        <div className="form-error-message">
                            {passError}
                        </div>
                    )}

                    {passSuccess && (
                        <div className="form-success-message">
                            Пароль успешно изменен!
                        </div>
                    )}

                    <div className="form-actions">
                        <button
                            type="submit"
                            disabled={changingPass || !passData.oldPassword || !passData.newPassword || !passData.confirmPassword}
                            className="save-btn"
                        >
                            {changingPass ? 'Изменение...' : 'Изменить пароль'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProfileEdit;

