import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Editor } from '@tinymce/tinymce-react';
import './Addblog.css';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

const initialBlogFormState = {
  blogName: '',
  blogTitle: '',
  description: '',
  image: null,
};

function AddBlog({ onSubmit, existingBlog }) {
  const [formData, setFormData] = useState(initialBlogFormState);

  const [editorHtmlContent, setEditorHtmlContent] = useState('');
  const fileInputRef = useRef(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (existingBlog) {
      setFormData({
        blogName: existingBlog.blogName || '',
        blogTitle: existingBlog.blogTitle || '',
        description: existingBlog.description || '',
        image: null,
      });
      setEditorHtmlContent(existingBlog.description || '');
    } else {
      setFormData(initialBlogFormState);
      setEditorHtmlContent('');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [existingBlog]);

  const handleMDEChange = (content, editor) => {
    setEditorHtmlContent(content);
    setFormData((prev) => ({ ...prev, description: content }));
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === 'image') {
      setFormData((prev) => ({ ...prev, image: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const action = existingBlog ? 'edit' : 'create';
    if (!hasPermission(action)) {
      alert(getRoleDeniedMessage(existingBlog ? 'edit blogs' : 'create blogs'));
      return;
    }

    const { blogName, blogTitle, description, image } = formData;

    if (!blogName || !blogTitle || !description || (!image && !existingBlog)) {
      alert('Please fill all fields!');
      return;
    }

    const data = new FormData();
    data.append('blogName', blogName);
    data.append('blogTitle', blogTitle);
    data.append('description', description);

    if (image) {
      data.append('Image', image);
    }

    try {
      const url = existingBlog
        ? `${process.env.REACT_APP_API_URL}/api/updateblog/${existingBlog._id}`
        : `${process.env.REACT_APP_API_URL}/api/addblog`;

      const method = existingBlog ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: data,
      });

      const result = await response.json();

      if (response.ok) {
        alert(existingBlog ? 'Blog updated successfully!' : 'Blog added successfully!');
        setFormData(initialBlogFormState);
        setEditorHtmlContent('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }

        onSubmit();
        navigate('/blogs');
      } else {
        alert(`Error: ${result.message || result.error}`);
      }
    } catch (err) {
      alert('Server error');
      console.error(err);
    }
  };

  return (
    <form className="add-blog-form" onSubmit={handleSubmit}>
      <h2 className="form-headingg">
        {existingBlog ? 'Edit Blog' : 'Add New Blog'}
      </h2>

      <label className="blogcontent">Blog Name:</label>
      <input
        type="text"
        name="blogName"
        value={formData.blogName}
        onChange={handleChange}
        required
      />

      <label className="blogcontent">Blog Title:</label>
      <input
        type='text'
        name="blogTitle"
        value={formData.blogTitle}
        onChange={handleChange}
        required
      />
      <label className="blogcontent">Blog Description:</label>
      <Editor
        apiKey={process.env.REACT_APP_TINYMCE_API_KEY}
        init={{
          height: 150, 
          menubar: false,
          plugins: [
            'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'print', 'preview', 'anchor',
            'searchreplace', 'visualblocks', 'code', 'fullscreen',
            'insertdatetime', 'media', 'table', 'paste', 'code', 'help', 'wordcount'
          ],
          toolbar: `undo redo | formatselect | bold italic backcolor | \
            alignleft aligncenter alignright alignjustify | \
            bullist numlist outdent indent | removeformat | help`
        }}
        value={editorHtmlContent}
        onEditorChange={handleMDEChange}
      />

      <label className="blogcontent1">Image:</label>
      <input
        type="file"
        id="imageInput"
        name="image"
        accept="image/*"
        onChange={handleChange}
        ref={fileInputRef}
        required={!existingBlog}
      />

      <div className="form-buttonss">
        <button type="submit" className="submit-btnn">
          {existingBlog ? 'Update' : 'Submit'}
        </button>
      </div>
    </form>
  );
}

export default AddBlog;