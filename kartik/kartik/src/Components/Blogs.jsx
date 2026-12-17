import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import {
  FaPlus,
  FaEdit,
  FaEye,
  FaTrash,
  FaArrowLeft,
  FaBookOpen,
  FaCalendarAlt
} from 'react-icons/fa';

import './Blogs.css';
import AddBlog from './Addblog';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

function Blogs() {
  const [showForm, setShowForm] = useState(false);
  const [dynamicBlogs, setDynamicBlogs] = useState([]);
  const [editBlog, setEditBlog] = useState(null);
  const [viewBlog, setViewBlog] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL;

  const getImageUrl = (image) => {
    if (!image) return '';

    if (
      image.startsWith('http://') ||
      image.startsWith('https://')
    ) {
      return image;
    }

    return `${API_URL}/uploads/blogs/${image}`;
  };

  const fetchBlogs = () => {
    fetch(`${API_URL}/api/blogs`)
      .then(res => res.json())
      .then(data => {
        setDynamicBlogs(
          Array.isArray(data) ? data : []
        );
      })
      .catch(err => {
        console.error('Fetch error:', err);
      });
  };

  const stripAllTags = (html) => {
    if (!html) return '';

    const doc = new DOMParser().parseFromString(
      DOMPurify.sanitize(html),
      'text/html'
    );
    return doc.body.textContent || '';
  };

  useEffect(() => {
    fetchBlogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddBlog = () => {
    if (!hasPermission('create')) {
      alert(getRoleDeniedMessage('create blogs'));
      return;
    }
    setShowForm(true);
    setEditBlog(null);
    setViewBlog(null);
  };

  const ControlAddBlog = () => {
    setShowForm(false);
    setEditBlog(null);
    fetchBlogs();
  };

  const handleDelete = async (id) => {
    if (!hasPermission('delete')) {
      alert(getRoleDeniedMessage('delete blogs'));
      return;
    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this blog?'
    );

    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `${API_URL}/api/blogs/${id}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(),
        }
      );

      const data = await res.json();

      if (res.ok) {
        alert('Blog deleted successfully!');
        fetchBlogs();
      } else {
        alert(data.message || data.error || 'Failed to delete blog.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Server error while deleting blog.');
    }
  };

  const handleEdit = (blog) => {
    if (!hasPermission('edit')) {
      alert(getRoleDeniedMessage('edit blogs'));
      return;
    }
    setEditBlog(blog);
    setShowForm(true);
    setViewBlog(null);
  };

  const handleView = (blog) => {
    setViewBlog(blog);
    setShowForm(false);
  };

  const handleBackToList = () => {
    setViewBlog(null);
  };

  return (
    <div className="Blogs-container">

      {/* =================================
          BLOG LIST HEADER
      ================================= */}

      {!showForm && !viewBlog && (
        <div className="blogs-page-header">

          <div className="blogs-heading">

            <div className="blogs-heading-icon">
              <FaBookOpen />
            </div>

            <div>
              <p className="blogs-eyebrow">
                CONTENT MANAGEMENT
              </p>

              <h1>
                Blogs
              </h1>

              <p>
                Create, manage and publish your blog content.
              </p>
            </div>

          </div>

          <button
            className="addblog-button"
            onClick={handleAddBlog}
          >
            <FaPlus />
            Add Blog
          </button>

        </div>
      )}


      {/* =================================
          BLOG COUNT
      ================================= */}

      {!showForm && !viewBlog && (
        <div className="blogs-meta">

          <div>
            <strong>
              {dynamicBlogs.length}
            </strong>

            <span>
              {dynamicBlogs.length === 1
                ? ' Blog'
                : ' Blogs'}
            </span>
          </div>

          <span className="blogs-meta-text">
            Total content available
          </span>

        </div>
      )}


      {/* =================================
          ADD / EDIT BLOG
      ================================= */}

      {showForm ? (

        <div className="blog-form-page">

          <button
            className="form-back-button"
            onClick={() => {
              setShowForm(false);
              setEditBlog(null);
            }}
          >
            <FaArrowLeft />
            Back to Blogs
          </button>

          <AddBlog
            onSubmit={ControlAddBlog}
            existingBlog={editBlog}
          />

        </div>

      ) : viewBlog ? (

        /* =================================
           BLOG DETAIL
        ================================= */

        <div className="blog-detail-page">

          <button
            className="detail-back-button"
            onClick={handleBackToList}
          >
            <FaArrowLeft />
            Back to Blogs
          </button>


          <article className="blog-detail">

            {viewBlog.image && (
              <div className="detail-image-wrapper">

                <img
                  className="detail-image"
                  src={getImageUrl(viewBlog.image)}
                  alt={viewBlog.blogTitle}
                />

              </div>
            )}


            <div className="detail-content">

              <div className="detail-category">
                <FaBookOpen />
                BLOG
              </div>

              <h1 className="detail-title">
                {viewBlog.blogTitle}
              </h1>

              <h3 className="detail-blog-name">
                {viewBlog.blogName}
              </h3>

              <div className="detail-divider"></div>

              <div
                className="detail-description"
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(viewBlog.description || '')
                }}
              />

              <div className="detail-footer">
                <span>
                  <FaCalendarAlt />
                  Blog Content
                </span>
              </div>

            </div>

          </article>

        </div>

      ) : (

        /* =================================
           BLOG LIST
        ================================= */

        <div className="Blogs">

          {dynamicBlogs.length === 0 ? (

            <div className="empty-blogs">

              <div className="empty-icon">
                <FaBookOpen />
              </div>

              <h2>
                No Blogs Yet
              </h2>

              <p>
                You haven't added any blogs yet.
                Start creating your first blog.
              </p>

              <button
                onClick={handleAddBlog}
              >
                <FaPlus />
                Create Your First Blog
              </button>

            </div>

          ) : (

            dynamicBlogs.map((blog) => (

              <article
                key={blog._id}
                className="Blog-dynamic"
              >

                {/* Image */}

                <div className="blog-image-wrapper">

                  {blog.image ? (
                    <img
                      className="image-css"
                      src={getImageUrl(blog.image)}
                      alt={blog.blogTitle}
                    />
                  ) : (
                    <div className="blog-no-image">
                      <FaBookOpen />
                    </div>
                  )}

                  <div className="blog-image-label">
                    BLOG
                  </div>

                </div>


                {/* Content */}

                <div className="blog-card-content">

                  <p className="Blog-name">
                    {blog.blogName}
                  </p>

                  <h2 className="Blog-title">
                    {blog.blogTitle}
                  </h2>

                  <p className="Blog-description">
                    {stripAllTags(
                      blog.description?.length > 100
                        ? blog.description.slice(0, 100) + '...'
                        : blog.description
                    )}
                  </p>


                  {/* Actions */}

                  <div className="blogbtn">

                    <button
                      className="editbtn"
                      onClick={() => handleEdit(blog)}
                      title="Edit Blog"
                    >
                      <FaEdit />
                      Edit
                    </button>

                    <button
                      className="Viewbtn"
                      onClick={() => handleView(blog)}
                      title="View Blog"
                    >
                      <FaEye />
                      View
                    </button>

                    <button
                      className="deletebtn"
                      onClick={() => handleDelete(blog._id)}
                      title="Delete Blog"
                    >
                      <FaTrash />
                      Delete
                    </button>

                  </div>

                </div>

              </article>

            ))

          )}

        </div>

      )}

    </div>
  );
}

export default Blogs;