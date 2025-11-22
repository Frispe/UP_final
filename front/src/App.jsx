import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeProvider';
import { AuthProvider } from './auth/AuthProvider';
import { CartProvider } from './cart/CartProvider';
import Menu from './components/Menu';
import Home from './home/Home';
import Catalog from './catalog/Catalog';
import About from './about/About';
import Cart from './cart/Cart';
import Login from './auth/Login';
import Reg from './auth/Reg';
import Product from './product/Product';
import Profile from './profile/Profile';
import AdminPanel from './admin/AdminPanel';
import Admin from './auth/Admin';
import './App.css';

function App() {
    // настройка роутинга и провайдеров
    return (
        <ThemeProvider>
            <AuthProvider>
                <CartProvider>
                    <div className='app'>
                        <BrowserRouter>
                            <Menu />
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/catalog" element={<Catalog />} />
                                <Route path="/product/:id" element={<Product />} />
                                <Route path="/about" element={<About />} />
                                <Route path="/cart" element={<Cart />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Reg />} />
                                <Route path="/admin" element={
                                    <Admin>
                                        <AdminPanel />
                                    </Admin>
                                } />
                            </Routes>
                        </BrowserRouter>
                    </div>
                </CartProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
