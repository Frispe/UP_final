import './AdminPanel.css';

function AdminNavbar({ activeSection, onSectionChange }) {
    const sections = [
        { id: 'categories', label: 'Категории' },
        { id: 'products', label: 'Товары' },
        { id: 'orders', label: 'Заказы' },
        { id: 'users', label: 'Пользователи' },
        { id: 'paymentMethods', label: 'Способы оплаты' }
    ];

    return (
        <div className="admin-navigation">
            {sections.map(section => (
                <button
                    key={section.id}
                    className={`admin-nav-btn ${activeSection === section.id ? 'active' : ''}`}
                    onClick={() => onSectionChange(section.id)}
                >
                    {section.label}
                </button>
            ))}
        </div>
    );
}

export default AdminNavbar;

