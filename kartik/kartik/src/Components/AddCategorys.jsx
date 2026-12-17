import React, { useEffect, useState } from 'react';
import './AddCategory.css';
import {
  FaArrowLeft,
  FaTags,
  FaPlus,
  FaSave
} from 'react-icons/fa';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

function AddCategory({
  onSubmit,
  existingCategory,
  onCancel
}) {
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (existingCategory) {
      setCategoryName(existingCategory.name || '');
    } else {
      setCategoryName('');
    }
  }, [existingCategory]);

  const handleChange = (e) => {
    setCategoryName(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isEdit = Boolean(existingCategory);
    if (!hasPermission(isEdit ? 'edit' : 'create')) {
      alert(
        getRoleDeniedMessage(
          isEdit ? 'edit categories' : 'create categories'
        )
      );
      return;
    }

    const trimmedName = categoryName.trim();

    if (!trimmedName) {
      alert('Please enter a category name!');
      return;
    }

    const url = isEdit
      ? `${API_URL}/api/Categorys/${existingCategory._id}`
      : `${API_URL}/api/Categorys`;

    const method = isEdit ? 'PUT' : 'POST';

    try {
      setLoading(true);

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders({
          'Content-Type': 'application/json'
        }),
        body: JSON.stringify({
          name: trimmedName
        })
      });

      const result = await response.json();

      if (response.ok) {
        alert(
          isEdit
            ? 'Category updated successfully!'
            : 'Category added successfully!'
        );

        setCategoryName('');

        if (onSubmit) {
          onSubmit(result.category);
        }
      } else {
        alert(
          result.message ||
          'Failed to process category.'
        );
      }
    } catch (err) {
      console.error('Category error:', err);

      alert(
        'Server error. Please check your connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-category-page">

      <div className="add-category-topbar">

        <button
          type="button"
          className="category-back-button"
          onClick={onCancel}
        >
          <FaArrowLeft />
          Back to Categories
        </button>

      </div>

      <form
        className="add-category-form"
        onSubmit={handleSubmit}
      >

        <div className="category-form-header">

          <div className="category-form-icon">
            {existingCategory ? <FaSave /> : <FaTags />}
          </div>

          <div>
            <p className="category-form-eyebrow">
              CATEGORY MANAGEMENT
            </p>

            <h2>
              {existingCategory
                ? 'Edit Category'
                : 'Add New Category'}
            </h2>

            <p>
              {existingCategory
                ? 'Update the category information below.'
                : 'Create a new category to organize your insights.'}
            </p>
          </div>

        </div>

        <div className="category-form-divider"></div>

        <div className="category-input-group">

          <label
            className="category-label"
            htmlFor="categoryName"
          >
            Category Name
            <span>*</span>
          </label>

          <div className="category-input-wrapper">

            <FaTags className="category-input-icon" />

            <input
              id="categoryName"
              type="text"
              name="categoryName"
              value={categoryName}
              onChange={handleChange}
              placeholder="e.g. Technology, Business, Career"
              required
              autoFocus
              disabled={loading}
            />

          </div>

          <small>
            Choose a clear name that describes the
            type of insight content.
          </small>

        </div>

        <div className="form-buttons">

          <button
            type="button"
            className="cancel-bttn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="submit-bttn"
            disabled={loading}
          >

            {existingCategory ? <FaSave /> : <FaPlus />}

            {loading
              ? 'Please wait...'
              : existingCategory
                ? 'Update Category'
                : 'Add Category'}

          </button>

        </div>

      </form>

    </div>
  );
}

export default AddCategory;