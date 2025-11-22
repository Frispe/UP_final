import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { AuthContext } from "../auth/AuthContext";
import logoImage from "../assets/image.png";
import "./Menu.css";

function Menu() {
    const { theme, toggleTheme } = useContext(ThemeContext);
    const { isAuthenticated, isAdmin, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const onLogout = () => {
        logout();
        navigate('/');
    };

    const getLinkStyles = (isActive) => {
        if (theme === 'light') {
            return {
                color: isActive ? "#F6FEF9" : "#003023",
                backgroundColor: isActive ? "#003023" : "transparent",
                border: isActive ? "2px solid #003023" : "2px solid transparent",
                borderRadius: "25px",
                padding: "10px 20px",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "16px"
            };
        } else {
            return {
                color: isActive ? "#003023" : "#F6FEF9",
                backgroundColor: isActive ? "#83C441" : "transparent",
                border: isActive ? "2px solid #83C441" : "2px solid transparent",
                borderRadius: "25px",
                padding: "10px 20px",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "16px"
            };
        }
    };

    return (
        <nav className="navbar" data-theme={theme}>
            <div className="navbar-container">
                <div className="navbar-brand">
                    <NavLink to="/" className="brand-link">
                        <div className="brand-avatar">
                            <img src={logoImage} alt="Logo" className="avatar-img" />
                        </div>
                        <span className="brand-name">eto chaaay</span>
                    </NavLink>
                </div>

                <div className="navbar-center">
                    <NavLink to="/" end style={({ isActive }) => getLinkStyles(isActive)}>Главная</NavLink>
                    <NavLink to="/catalog" style={({ isActive }) => getLinkStyles(isActive)}>Каталог</NavLink>
                    <NavLink to="/about" style={({ isActive }) => getLinkStyles(isActive)}>О нас</NavLink>
                </div>

                <div className="navbar-right">
                    <NavLink to="/cart" style={({ isActive }) => getLinkStyles(isActive)}>Корзина</NavLink>
                    {isAuthenticated ? (
                        <>
                            <NavLink to="/profile" style={({ isActive }) => getLinkStyles(isActive)}>Профиль</NavLink>
                            {isAdmin && (
                                <NavLink to="/admin" style={({ isActive }) => getLinkStyles(isActive)}>Админ</NavLink>
                            )}
                            <button className="logout-btn" onClick={onLogout} style={{ color: theme === 'light' ? "#003023" : "#F6FEF9",
                                backgroundColor: "transparent",
                                border: `2px solid ${theme === 'light' ? "#003023" : "#F6FEF9"}`,
                                borderRadius: "25px", padding: "10px 20px", fontWeight: "600", fontSize: "16px",
                                cursor: "pointer" }}>Выход
                            </button>
                        </>
                    ) : (
                        <NavLink to="/login" style={({ isActive }) => getLinkStyles(isActive)}>Вход</NavLink>
                    )}
                    
                    <button className="theme-toggle-btn" onClick={toggleTheme} style={{ color: theme === 'light' ? "#003023" : "#F6FEF9",
                            backgroundColor: "transparent", border: `2px solid ${theme === 'light' ? "#003023" : "#F6FEF9"}`,
                            borderRadius: "20px", padding: "10px 18px", fontWeight: "600",
                            fontSize: "16px", cursor: "pointer" }}>{theme === 'light' ? 'Темная' : 'Светлая'}
                    </button>
                </div>
            </div>
        </nav>
    );
}

export default Menu;
