import React, { useEffect, useState } from 'react';
import './Categorys.css';
import AddCategory from './AddCategorys';
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaTags,
  FaCalendarAlt
} from 'react-icons/fa';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

function Category() {
  const [showForm, setShowForm] = useState(false);
  const [categories, setCategories] = useState([]);
  const [editCategory, setEditCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL;

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/api/Categorys`);

      if (!res.ok) {
        throw new Error('Failed to fetch categories');
      }

      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddCategory = () => {
    if (!hasPermission('create')) {
      alert(getRoleDeniedMessage('create categories'));
      return;
    }
    setEditCategory(null);
    setShowForm(true);
  };

  const handleSubmit = () => {
    setShowForm(false);
    setEditCategory(null);
    fetchCategories();
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditCategory(null);
  };

  const handleEdit = (category) => {
    if (!hasPermission('edit')) {
      alert(getRoleDeniedMessage('edit categories'));
      return;
    }
    setEditCategory(category);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!hasPermission('delete')) {
      alert(getRoleDeniedMessage('delete categories'));
      return;
    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this category?'
    );

    if (!confirmDelete) return;

    try {
      const res = await fetch(`${API_URL}/api/Categorys/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      const result = await res.json();

      if (res.ok) {
        alert('Category deleted successfully!');
        fetchCategories();
      } else {
        alert(result.message || 'Failed to delete category.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Server error while deleting category.');
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="Category-container">

      {showForm ? (
        <div className="category-form-page">
          <AddCategory
            onSubmit={handleSubmit}
            existingCategory={editCategory}
            onCancel={handleCancel}
          />
        </div>
      ) : (
        <>
          <div className="category-page-header">

            <div className="category-heading-section">
              <div className="category-title-icon">
                <FaTags />
              </div>

              <div>
                <p className="category-eyebrow">
                  CONTENT MANAGEMENT
                </p>

                <h1>Categories</h1>

                <p className="category-subtitle">
                  Create and manage categories used to organize your insights.
                </p>
              </div>
            </div>

            <button
              className="add-category-button"
              onClick={handleAddCategory}
            >
              <FaPlus />
              Add Category
            </button>

          </div>

          <div className="category-summary">

            <div className="category-summary-icon">
              <FaTags />
            </div>

            <div>
              <span>Total Categories</span>
              <strong>{categories.length}</strong>
            </div>

          </div>

          <div className="Category-table-container">

            {loading ? (
              <div className="category-loading">
                <div className="category-loader"></div>
                <p>Loading categories...</p>
              </div>
            ) : categories.length === 0 ? (
              <div className="category-empty-state">

                <div className="category-empty-icon">
                  <FaTags />
                </div>

                <h2>No Categories Yet</h2>

                <p>
                  Create your first category to start organizing
                  your insight content.
                </p>

                <button
                  className="empty-add-category"
                  onClick={handleAddCategory}
                >
                  <FaPlus />
                  Add First Category
                </button>

              </div>
            ) : (
              <table className="Category-table">

                <thead>
                  <tr>
                    <th className="serial-column">Sr. No.</th>
                    <th>Category Name</th>
                    <th>Created On</th>
                    <th className="actions-column">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category, index) => (
                    <tr key={category._id}>

                      <td>
                        <span className="serial-number">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </td>

                      <td>
                        <div className="category-name-cell">

                          <div className="category-small-icon">
                            <FaTags />
                          </div>

                          <span>{category.name}</span>

                        </div>
                      </td>

                      <td>
                        <div className="category-date">
                          <FaCalendarAlt />
                          {formatDate(category.createdAt)}
                        </div>
                      </td>

                      <td>
                        <div className="category-actions">

                          <button
                            className="category-edit-btn"
                            onClick={() => handleEdit(category)}
                            title="Edit Category"
                          >
                            <FaEdit />
                            Edit
                          </button>

                          <button
                            className="category-delete-btn"
                            onClick={() =>
                              handleDelete(category._id)
                            }
                            title="Delete Category"
                          >
                            <FaTrash />
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            )}

          </div>
        </>
      )}

    </div>
  );
}

export default Category;