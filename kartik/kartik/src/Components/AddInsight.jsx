import React, { useState, useEffect, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import {
  FaArrowLeft,
  FaLightbulb,
  FaUser,
  FaHeading,
  FaTag,
  FaImage,
  FaSave
} from 'react-icons/fa';
import './AddInsight.css';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

const initialInsightFormState = {
  AuthorName: '',
  Title: '',
  Heading: '',
  Description: '',
  Image: null,
  Category: ''
};

function AddInsight({
  existingInsight,
  onInsightSubmit,
  onCancel
}) {
  const [formData, setFormData] = useState(initialInsightFormState);
  const [categories, setCategories] = useState([]);
  const [editorHtmlContent, setEditorHtmlContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef(null);

  const API_URL = process.env.REACT_APP_API_URL;

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/Categorys`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }

        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('Category fetch error:', error);
      }
    };

    fetchCategories();
  }, [API_URL]);

  // Load existing insight when editing
  useEffect(() => {
    if (existingInsight) {
      setFormData({
        AuthorName: existingInsight.AuthorName || '',
        Title: existingInsight.Title || '',
        Heading: existingInsight.Heading || '',
        Description: existingInsight.Description || '',
        Image: null,
        Category: existingInsight.Category || ''
      });

      setEditorHtmlContent(
        existingInsight.Description || ''
      );
    } else {
      setFormData(initialInsightFormState);
      setEditorHtmlContent('');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [existingInsight]);

  const handleEditorChange = (content) => {
    setEditorHtmlContent(content);

    setFormData((prev) => ({
      ...prev,
      Description: content
    }));
  };

  const handleChange = (e) => {
    const {
      name,
      value,
      files
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'Image'
          ? files[0]
          : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const action = existingInsight ? 'edit' : 'create';
    if (!hasPermission(action)) {
      alert(
        getRoleDeniedMessage(
          existingInsight ? 'edit insights' : 'create insights'
        )
      );
      return;
    }

    const {
      AuthorName,
      Title,
      Heading,
      Description,
      Image,
      Category
    } = formData;

    if (
      !AuthorName.trim() ||
      !Title.trim() ||
      !Heading.trim() ||
      !Description.trim() ||
      !Category
    ) {
      alert(
        'Please fill all fields and select a category!'
      );
      return;
    }

    if (!Image && !existingInsight) {
      alert(
        'Please select an image for the new Insight!'
      );
      return;
    }

    const dataToSend = new FormData();

    dataToSend.append('AuthorName', AuthorName);
    dataToSend.append('Title', Title);
    dataToSend.append('Heading', Heading);
    dataToSend.append('Description', Description);
    dataToSend.append('Category', Category);

    if (Image) {
      dataToSend.append('Image', Image);
    }

    const url = existingInsight
      ? `${API_URL}/api/updateInsight/${existingInsight._id}`
      : `${API_URL}/api/addInsight`;

    const method = existingInsight
      ? 'PUT'
      : 'POST';

    try {
      setIsSubmitting(true);

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: dataToSend
      });

      const result = await response.json();

      if (response.ok) {
        alert(
          existingInsight
            ? 'Insight updated successfully!'
            : 'Insight added successfully!'
        );

        if (onInsightSubmit) {
          onInsightSubmit();
        }
      } else {
        alert(
          result.message ||
          'Failed to process request.'
        );

        console.error(
          'Backend error:',
          result
        );
      }
    } catch (error) {
      console.error(
        'Submission error:',
        error
      );

      alert(
        'Failed to submit Insight. Please check your network connection and server.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-insight-page">

      {/* TOP BACK BUTTON */}
      {onCancel && (
        <button
          type="button"
          className="insight-back-button"
          onClick={onCancel}
        >
          <FaArrowLeft />
          <span>Back to Insights</span>
        </button>
      )}

      <form
        className="add-Insight-form"
        onSubmit={handleSubmit}
      >

        {/* FORM HEADER */}
        <div className="insight-form-header">

          <div className="insight-form-icon">
            <FaLightbulb />
          </div>

          <div>
            <div className="insight-form-eyebrow">
              INSIGHT MANAGEMENT
            </div>

            <h2 className="form-heading">
              {existingInsight
                ? 'Edit Insight'
                : 'Add New Insight'}
            </h2>

            <p className="insight-form-subtitle">
              {existingInsight
                ? 'Update the details of this insight.'
                : 'Create and publish a new insight.'}
            </p>
          </div>

        </div>

        {/* BASIC INFORMATION */}
        <div className="insight-section">

          <div className="insight-section-title">
            <FaLightbulb />
            <span>Basic Information</span>
          </div>

          <div className="form-row">

            {/* AUTHOR */}
            <div className="form-group">

              <label htmlFor="AuthorName">
                Author Name
              </label>

              <div className="insight-input-wrapper">
                <FaUser />

                <input
                  type="text"
                  id="AuthorName"
                  name="AuthorName"
                  value={formData.AuthorName}
                  onChange={handleChange}
                  placeholder="Enter author name"
                  required
                />
              </div>

            </div>

            {/* TITLE */}
            <div className="form-group">

              <label htmlFor="Title">
                Title
              </label>

              <div className="insight-input-wrapper">
                <FaHeading />

                <input
                  type="text"
                  id="Title"
                  name="Title"
                  value={formData.Title}
                  onChange={handleChange}
                  placeholder="Enter insight title"
                  required
                />
              </div>

            </div>

            {/* HEADING */}
            <div className="form-group">

              <label htmlFor="Heading">
                Heading
              </label>

              <div className="insight-input-wrapper">
                <FaHeading />

                <input
                  type="text"
                  id="Heading"
                  name="Heading"
                  value={formData.Heading}
                  onChange={handleChange}
                  placeholder="Enter insight heading"
                  required
                />
              </div>

            </div>

          </div>

          {/* CATEGORY */}
          <div className="form-group category-group">

            <label htmlFor="Category">
              Category
            </label>

            <div className="insight-input-wrapper">
              <FaTag />

              <select
                id="Category"
                name="Category"
                value={formData.Category}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select Category
                </option>

                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category.name}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

        </div>

        {/* DESCRIPTION */}
        <div className="insight-section">

          <div className="insight-section-title">
            <FaHeading />
            <span>Insight Description</span>
          </div>

          <div className="description-group">

            <label htmlFor="Description">
              Description
            </label>

            <div className="editor-wrapper">

              <Editor
                apiKey={process.env.REACT_APP_TINYMCE_API_KEY}
                init={{
                  height: 250,
                  menubar: false,
                  plugins: [
                    'advlist',
                    'autolink',
                    'lists',
                    'link',
                    'image',
                    'charmap',
                    'preview',
                    'anchor',
                    'searchreplace',
                    'visualblocks',
                    'code',
                    'fullscreen',
                    'insertdatetime',
                    'media',
                    'table',
                    'paste',
                    'help',
                    'wordcount'
                  ],
                  toolbar: `undo redo | formatselect | bold italic backcolor |
                    alignleft aligncenter alignright alignjustify |
                    bullist numlist outdent indent |
                    removeformat | help`
                }}
                value={editorHtmlContent}
                onEditorChange={handleEditorChange}
              />

            </div>

          </div>

        </div>

        {/* IMAGE */}
        <div className="insight-section">

          <div className="insight-section-title">
            <FaImage />
            <span>Insight Image</span>
          </div>

          <div className="form-group image-group">

            <label htmlFor="imageInput">
              Upload Image
            </label>

            <div className="image-upload-box">

              <FaImage className="image-upload-icon" />

              <div className="image-upload-content">

                <span className="image-upload-title">
                  Choose an image
                </span>

                <span className="image-upload-text">
                  JPG, JPEG, PNG or WEBP
                </span>

              </div>

              <input
                type="file"
                id="imageInput"
                name="Image"
                accept="image/*"
                onChange={handleChange}
                required={
                  !existingInsight ||
                  !existingInsight.Image
                }
                ref={fileInputRef}
              />

            </div>

            {existingInsight &&
              existingInsight.Image && (
                <p className="current-image">
                  Current image is already uploaded. Select a new image only if you want to replace it.
                </p>
              )}

          </div>

        </div>

        {/* BUTTONS */}
        <div className="form-buttons">

          {onCancel && (
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              <FaArrowLeft />
              <span>Cancel</span>
            </button>
          )}

          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting}
          >
            <FaSave />

            <span>
              {isSubmitting
                ? 'Saving...'
                : existingInsight
                  ? 'Update Insight'
                  : 'Submit Insight'}
            </span>
          </button>

        </div>

      </form>

    </div>
  );
}

export default AddInsight;