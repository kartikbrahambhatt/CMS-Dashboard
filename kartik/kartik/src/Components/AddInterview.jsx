import React, { useState, useEffect, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import './AddInterview.css';
import {
  FaArrowLeft,
  FaBriefcase,
  FaBuilding,
  FaUserTie,
  FaLink,
  FaImage,
  FaSave,
  FaPlus
} from 'react-icons/fa';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

const initialInterviewFormState = {
  Name: '',
  CompanyName: '',
  Description: '',
  Image: null,
  Position: '',
  CompanyURL: ''
};

function AddInterview({
  existingInterview,
  onInterviewSubmit,
  onCancel
}) {
  const [formData, setFormData] = useState(initialInterviewFormState);
  const [editorHtmlContent, setEditorHtmlContent] = useState('');
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (existingInterview) {
      setFormData({
        Name: existingInterview.Name || '',
        CompanyName: existingInterview.CompanyName || '',
        Description: existingInterview.Description || '',
        Image: null,
        Position: existingInterview.Position || '',
        CompanyURL: existingInterview.CompanyURL || ''
      });

      setEditorHtmlContent(
        existingInterview.Description || ''
      );
    } else {
      setFormData(initialInterviewFormState);
      setEditorHtmlContent('');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [existingInterview]);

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
      [name]: name === 'Image'
        ? files[0]
        : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const action = existingInterview ? 'edit' : 'create';
    if (!hasPermission(action)) {
      alert(
        getRoleDeniedMessage(
          existingInterview ? 'edit interviews' : 'create interviews'
        )
      );
      return;
    }

    const {
      Name,
      CompanyName,
      Description,
      Image,
      Position,
      CompanyURL
    } = formData;

    if (
      !Name.trim() ||
      !CompanyName.trim() ||
      !Description.trim() ||
      !Position.trim() ||
      !CompanyURL.trim()
    ) {
      alert('Please fill all text fields!');
      return;
    }

    if (!Image && !existingInterview) {
      alert('Please select an image for the new interview!');
      return;
    }

    try {
      new URL(CompanyURL);
    } catch (error) {
      alert('Please enter a valid Company URL.');
      return;
    }

    try {
      setLoading(true);

      const dataToSend = new FormData();

      dataToSend.append('Name', Name);
      dataToSend.append('CompanyName', CompanyName);
      dataToSend.append('Description', Description);
      dataToSend.append('Position', Position);
      dataToSend.append('CompanyURL', CompanyURL);

      if (Image) {
        dataToSend.append('Image', Image);
      }

      const url = existingInterview
        ? `${process.env.REACT_APP_API_URL}/api/updateinterview/${existingInterview._id}`
        : `${process.env.REACT_APP_API_URL}/api/addInterview`;

      const method = existingInterview
        ? 'PUT'
        : 'POST';

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: dataToSend
      });

      const result = await response.json();

      if (response.ok) {

        alert(
          existingInterview
            ? 'Interview updated successfully!'
            : 'Interview added successfully!'
        );

        if (onInterviewSubmit) {
          onInterviewSubmit();
        }

      } else {

        alert(
          `Error: ${
            result.message ||
            'Failed to process request.'
          }`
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
        'Failed to submit interview. Please check your network connection and server.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-interview-page">

      <form
        className="add-interview-form"
        onSubmit={handleSubmit}
      >

        {/* ==============================
            FORM HEADER
        ============================== */}

        <div className="interview-form-header">

          <div className="interview-form-icon">
            {existingInterview
              ? <FaSave />
              : <FaBriefcase />
            }
          </div>

          <div>

            <p className="interview-form-eyebrow">
              INTERVIEW MANAGEMENT
            </p>

            <h2 className="form-heading">
              {existingInterview
                ? 'Edit Interview'
                : 'Add New Interview'
              }
            </h2>

            <p className="interview-form-subtitle">
              {existingInterview
                ? 'Update the interview information below.'
                : 'Add an interview story to your content collection.'
              }
            </p>

          </div>

        </div>

        <div className="interview-form-divider"></div>

        {/* ==============================
            BASIC INFORMATION
        ============================== */}

        <div className="interview-form-section">

          <div className="section-heading">
            <FaUserTie />
            <span>Basic Information</span>
          </div>

          <div className="form-row">

            <div className="form-group">

              <label htmlFor="Name">
                Name
                <span>*</span>
              </label>

              <div className="interview-input-wrapper">

                <FaUserTie />

                <input
                  type="text"
                  id="Name"
                  name="Name"
                  value={formData.Name}
                  onChange={handleChange}
                  placeholder="Enter candidate name"
                  required
                  disabled={loading}
                />

              </div>

            </div>

            <div className="form-group">

              <label htmlFor="CompanyName">
                Company Name
                <span>*</span>
              </label>

              <div className="interview-input-wrapper">

                <FaBuilding />

                <input
                  type="text"
                  id="CompanyName"
                  name="CompanyName"
                  value={formData.CompanyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                  disabled={loading}
                />

              </div>

            </div>

          </div>

          <div className="form-row">

            <div className="form-group">

              <label htmlFor="Position">
                Position
                <span>*</span>
              </label>

              <div className="interview-input-wrapper">

                <FaBriefcase />

                <input
                  type="text"
                  id="Position"
                  name="Position"
                  value={formData.Position}
                  onChange={handleChange}
                  placeholder="e.g. Software Engineer"
                  required
                  disabled={loading}
                />

              </div>

            </div>

            <div className="form-group">

              <label htmlFor="CompanyURL">
                Company URL
                <span>*</span>
              </label>

              <div className="interview-input-wrapper">

                <FaLink />

                <input
                  type="url"
                  id="CompanyURL"
                  name="CompanyURL"
                  value={formData.CompanyURL}
                  onChange={handleChange}
                  placeholder="https://company.com"
                  required
                  disabled={loading}
                />

              </div>

            </div>

          </div>

        </div>

        {/* ==============================
            DESCRIPTION
        ============================== */}

        <div className="interview-form-section">

          <div className="section-heading">
            <FaBriefcase />
            <span>Interview Description</span>
          </div>

          <div className="description-group">

            <label htmlFor="Description">
              Description
              <span>*</span>
            </label>

            <div className="editor-wrapper">

              <Editor
                apiKey={process.env.REACT_APP_TINYMCE_API_KEY}
                init={{
                  height: 300,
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
                  toolbar:
                    'undo redo | formatselect | ' +
                    'bold italic underline | ' +
                    'alignleft aligncenter alignright alignjustify | ' +
                    'bullist numlist outdent indent | ' +
                    'link | removeformat | help'
                }}
                value={editorHtmlContent}
                onEditorChange={handleEditorChange}
              />

            </div>

          </div>

        </div>

        {/* ==============================
            IMAGE
        ============================== */}

        <div className="interview-form-section">

          <div className="section-heading">
            <FaImage />
            <span>Interview Image</span>
          </div>

          <div className="image-upload-group">

            <label htmlFor="imageInput">
              Upload Image
              {!existingInterview && <span>*</span>}
            </label>

            <div className="file-upload-box">

              <FaImage className="file-upload-icon" />

              <div>

                <input
                  type="file"
                  id="imageInput"
                  name="Image"
                  accept="image/*"
                  onChange={handleChange}
                  required={
                    !existingInterview ||
                    !existingInterview.Image
                  }
                  ref={fileInputRef}
                  disabled={loading}
                />

                <p>
                  {formData.Image
                    ? formData.Image.name
                    : existingInterview
                      ? 'Choose a new image or keep the current image'
                      : 'Choose an image for this interview'
                  }
                </p>

              </div>

            </div>

            {existingInterview &&
              existingInterview.Image && (
                <div className="current-image-note">
                  Current image is already saved.
                  Upload a new image only if you want to replace it.
                </div>
              )}

          </div>

        </div>

        {/* ==============================
            BUTTONS
        ============================== */}

        <div className="form-buttons">

          {onCancel && (
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancel}
              disabled={loading}
            >
              <FaArrowLeft />
              Cancel
            </button>
          )}

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >

            {existingInterview
              ? <FaSave />
              : <FaPlus />
            }

            {loading
              ? 'Please wait...'
              : existingInterview
                ? 'Update Interview'
                : 'Add Interview'
            }

          </button>

        </div>

      </form>

    </div>
  );
}

export default AddInterview;