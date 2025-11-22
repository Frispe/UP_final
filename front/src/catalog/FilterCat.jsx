import './FilterCat.css';

function FilterCat({ categories, selectedCategories, onCategoryChange }) {
    const toggle = (categoryId) => {
        const id = Number(categoryId);
        const selected = selectedCategories.map(catId => Number(catId));
        const newSel = selected.includes(id) 
            ? selected.filter(catId => catId !== id)
            : [...selected, id];
        onCategoryChange(newSel);
    };

    return (
        <div className="category-filter">
            <h2>Категории</h2>
            <div className="categories-list">
                {categories.map(category => {
                    const categoryId = Number(category.ID_category || category.id_category);
                    const selected = selectedCategories.map(catId => Number(catId));
                    const checked = selected.includes(categoryId);
                    
                    return (
                        <label key={categoryId} className="category-item">
                            <input type="checkbox" checked={checked} onChange={() => toggle(categoryId)} />
                            <span>{category.category_name}</span>
                        </label>
                    );
                })}
            </div>
        </div>
    );
}

export default FilterCat;

