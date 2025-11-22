import './About.css';
import Footer from '../components/Footer';

function About() {
    return (
        <div className="about-page">
            <section className="about-header">
                <h1>О нас</h1>
            </section>
            
            <section className="about-content">
                <div className="info-card">
                    <h2>Цель компании</h2>
                    <p>
                        Мы стремимся приносить удовольствие от чаепития каждому нашему клиенту, 
                        предлагая только качественный чай с гарантией свежести 
                        и быстрой доставкой. Так что выбирайте нас, а то купите некачественный чай...
                    </p>
                </div>
                
                <div className="info-card">
                    <h2>Наши контакты</h2>
                    <p>Телефон: 8 (800)-555-35-35</p>
                    <p>Email: info@etochaay.ru</p>
                    <p>Адрес: г. Москва, Нахимовский п-т, 21</p>
                </div>
                
                <div className="info-card">
                    <h2>Режим работы</h2>
                    <p>Пн-Сб: 9:00 - 21:00</p>
                    <p>Вс: 8:00 - 23:00</p>
                </div>
            </section>
            <Footer />
        </div>
    );
}

export default About;



