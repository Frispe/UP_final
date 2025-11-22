import { useState, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../auth/AuthContext';
import ProfileData from './ProfileData';
import ProfileEdit from './ProfileEdit';
import ProfileOrders from './ProfileOrders';
import Footer from '../components/Footer';
import './Profile.css';

function Profile() {
    const { isAuthenticated } = useContext(AuthContext);
    const [tab, setTab] = useState('data');

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="profile-page">
            <div className="profile-container">
                <h1 className="profile-title">Профиль пользователя</h1>
                
                <div className="profile-tabs">
                    <button
                        className={`profile-tab ${tab === 'data' ? 'active' : ''}`}
                        onClick={() => setTab('data')}
                    >
                        Мои данные
                    </button>
                    <button
                        className={`profile-tab ${tab === 'edit' ? 'active' : ''}`}
                        onClick={() => setTab('edit')}
                    >
                        Изменить данные
                    </button>
                    <button
                        className={`profile-tab ${tab === 'orders' ? 'active' : ''}`}
                        onClick={() => setTab('orders')}
                    >
                        Мои заказы
                    </button>
                </div>

                <div className="profile-content">
                    {tab === 'data' && <ProfileData />}
                    {tab === 'edit' && <ProfileEdit />}
                    {tab === 'orders' && <ProfileOrders />}
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default Profile;

