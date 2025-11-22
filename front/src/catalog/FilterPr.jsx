import './FilterPr.css';

function FilterPr({ priceRange, onPriceChange }) {
    const minChange = (e) => {
        onPriceChange(e.target.value, priceRange.max);
    };

    const maxChange = (e) => {
        onPriceChange(priceRange.min, e.target.value);
    };

    return (
        <div className="price-filter">
            <h2>Цена</h2>
            <div className="price-inputs">
                <div className="price-input-group">
                    <label>От:</label>
                    <input 
                        type="number" 
                        value={priceRange.min} 
                        onChange={minChange}
                        placeholder="0"
                        min="0"
                    />
                </div>
                <div className="price-input-group">
                    <label>До:</label>
                    <input 
                        type="number" 
                        value={priceRange.max} 
                        onChange={maxChange}
                        placeholder="Много"
                        min="0"
                    />
                </div>
            </div>
        </div>
    );
}

export default FilterPr;

