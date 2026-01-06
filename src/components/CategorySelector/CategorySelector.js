import React from 'react';
import { CATEGORIES } from '../../constants/categories';
import './CategorySelector.css';

function CategorySelector({ onSelectCategory }) {
  return (
    <div className="category-selector">
      <div className="category-grid">
        {CATEGORIES.map((category) => (
          <button
            key={category.value}
            className="category-button"
            onClick={() => onSelectCategory(category.value)}
          >
            {category.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default CategorySelector;
