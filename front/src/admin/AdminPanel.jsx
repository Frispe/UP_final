import { useState } from 'react';
import AdminNavbar from './AdminNavbar';
import Categories from './Categories';
import Products from './Products';
import Orders from './Orders';
import Users from './Users';
import PaymentMethods from './PaymentMethods';
import Footer from '../components/Footer';
import './AdminPanel.css';

function AdminPanel() {
    const [activeSection, setActiveSection] = useState('categories');

    const handleError = (error, details = '') => {
        console.error('Admin Panel Error:', error, details);
        alert(error || 'Произошла ошибка');
    };

    const renderSection = () => {
        switch (activeSection) {
            case 'categories':
                return <Categories onError={handleError} />;
            case 'products':
                return <Products onError={handleError} />;
            case 'paymentMethods':
                return <PaymentMethods onError={handleError} />;
            case 'orders':
                return <Orders onError={handleError} />;
            case 'users':
                return <Users onError={handleError} />;
            default:
                return <Categories onError={handleError} />;
        }
    };

    return (
        <div className="admin-panel">
            <div className="admin-content">
                <h1 className="admin-main-title">Панель администратора</h1>
                <AdminNavbar activeSection={activeSection} onSectionChange={setActiveSection}/>
                <div className="admin-section-content">
                    {renderSection()}
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default AdminPanel;

