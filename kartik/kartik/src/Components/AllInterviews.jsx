import React, { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import './AllInterviews.css';
import AddInterview from './AddInterview';
import {
  FaPlus,
  FaEdit,
  FaEye,
  FaTrash,
  FaArrowLeft,
  FaBriefcase,
  FaBuilding,
  FaUserTie,
  FaExternalLinkAlt
} from 'react-icons/fa';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

function AllInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [editInterviewData, setEditInterviewData] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL;

  const getImageUrl = (image) => {
    if (!image) return '';

    if (
      image.startsWith('http://') ||
      image.startsWith('https://')
    ) {
      return image;
    }

    return `${API_URL}/uploads/interviews/${image}`;
  };

  const fetchInterviews = async () => {
    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/api/interviews`);

      if (!res.ok) {
        throw new Error('Failed to fetch interviews');
      }

      const data = await res.json();
      setInterviews(data);
    } catch (error) {
      console.error('Error fetching interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = () => {
    if (!hasPermission('create')) {
      alert(getRoleDeniedMessage('create interviews'));
      return;
    }
    setSelectedInterview(null);
    setEditInterviewData(null);
    setShowAddForm(true);
  };

  const handleView = (interview) => {
    setSelectedInterview(interview);
    setEditInterviewData(null);
    setShowAddForm(false);
  };

  const handleEdit = (interview) => {
    if (!hasPermission('edit')) {
      alert(getRoleDeniedMessage('edit interviews'));
      return;
    }
    setEditInterviewData(interview);
    setSelectedInterview(null);
    setShowAddForm(true);
  };

  const handleBack = () => {
    setSelectedInterview(null);
    setEditInterviewData(null);
    setShowAddForm(false);
    fetchInterviews();
  };

  const handleInterviewSubmit = () => {
    fetchInterviews();
    setEditInterviewData(null);
    setShowAddForm(false);
  };

  const handleDelete = async (id) => {
    if (!hasPermission('delete')) {
      alert(getRoleDeniedMessage('delete interviews'));
      return;
    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this interview?'
    );

    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `${API_URL}/api/interviews/${id}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders()
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || data.error || 'Delete failed!');
        return;
      }

      alert('Interview deleted successfully!');
      fetchInterviews();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Delete failed!');
    }
  };

  const stripHtml = (html) => {
    if (!html) return '';

    const doc = new DOMParser().parseFromString(
      DOMPurify.sanitize(html),
      'text/html'
    );

    return doc.body.textContent || '';
  };

  return (
    <div className="all-interviews-container">

      {/* ==============================
          ADD / EDIT FORM
      ============================== */}

      {showAddForm ? (
        <div className="interview-form-page">

          <button
            className="interview-back-button"
            onClick={handleBack}
          >
            <FaArrowLeft />
            Back to Interviews
          </button>

          <AddInterview
            existingInterview={editInterviewData}
            onInterviewSubmit={handleInterviewSubmit}
            onCancel={handleBack}
          />

        </div>

      ) : selectedInterview ? (

        /* ==============================
           DETAIL VIEW
        ============================== */

        <div className="interview-detail-page">

          <button
            className="interview-back-button"
            onClick={handleBack}
          >
            <FaArrowLeft />
            Back to Interviews
          </button>

          <div className="interview-detail-card">

            <div className="interview-detail-top">

              <div className="interview-detail-heading">

                <span className="interview-detail-label">
                  INTERVIEW
                </span>

                <h1>
                  {selectedInterview.Name}
                </h1>

                <p>
                  {selectedInterview.Position}
                  {' at '}
                  {selectedInterview.CompanyName}
                </p>

              </div>

              {selectedInterview.Image && (
                <div className="interview-detail-image-wrapper">

                  <img
                    src={getImageUrl(selectedInterview.Image)}
                    alt={selectedInterview.Name}
                    className="interview-detail-image"
                  />

                </div>
              )}

            </div>

            <div className="interview-info-grid">

              <div className="interview-info-box">

                <div className="interview-info-icon">
                  <FaUserTie />
                </div>

                <div>
                  <span>Candidate</span>
                  <strong>{selectedInterview.Name}</strong>
                </div>

              </div>

              <div className="interview-info-box">

                <div className="interview-info-icon">
                  <FaBuilding />
                </div>

                <div>
                  <span>Company</span>
                  <strong>{selectedInterview.CompanyName}</strong>
                </div>

              </div>

              <div className="interview-info-box">

                <div className="interview-info-icon">
                  <FaBriefcase />
                </div>

                <div>
                  <span>Position</span>
                  <strong>{selectedInterview.Position}</strong>
                </div>

              </div>

            </div>

            <div className="interview-description">

              <div className="description-heading">
                <FaBriefcase />
                <h2>Description</h2>
              </div>

              <div
                className="description-content"
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(selectedInterview.Description || '')
                }}
              />

            </div>

            <div className="interview-company-link">

              <div>
                <span>Company Website</span>
                <p>{selectedInterview.CompanyURL}</p>
              </div>

              <a
                href={selectedInterview.CompanyURL}
                target="_blank"
                rel="noreferrer"
              >
                Visit Website
                <FaExternalLinkAlt />
              </a>

            </div>

            <div className="interview-detail-actions">

              <button
                className="detail-edit-button"
                onClick={() => handleEdit(selectedInterview)}
              >
                <FaEdit />
                Edit Interview
              </button>

              <button
                className="detail-delete-button"
                onClick={() =>
                  handleDelete(selectedInterview._id)
                }
              >
                <FaTrash />
                Delete Interview
              </button>

            </div>

          </div>

        </div>

      ) : (

        /* ==============================
           INTERVIEW LIST
        ============================== */

        <>

          <div className="interview-page-header">

            <div className="interview-heading-section">

              <div className="interview-title-icon">
                <FaBriefcase />
              </div>

              <div>

                <p className="interview-eyebrow">
                  CONTENT MANAGEMENT
                </p>

                <h1>Interviews</h1>

                <p className="interview-subtitle">
                  Manage interview stories and career experiences.
                </p>

              </div>

            </div>

            <button
              className="add-interview-button"
              onClick={handleAdd}
            >
              <FaPlus />
              Add Interview
            </button>

          </div>

          <div className="interview-summary">

            <div className="interview-summary-icon">
              <FaBriefcase />
            </div>

            <div>
              <span>Total Interviews</span>
              <strong>{interviews.length}</strong>
            </div>

          </div>

          <div className="interviews-table-container">

            {loading ? (

              <div className="interview-loading">

                <div className="interview-loader"></div>

                <p>Loading interviews...</p>

              </div>

            ) : interviews.length === 0 ? (

              <div className="interview-empty-state">

                <div className="interview-empty-icon">
                  <FaBriefcase />
                </div>

                <h2>No Interviews Yet</h2>

                <p>
                  Add your first interview to start building
                  your interview collection.
                </p>

                <button
                  className="empty-add-interview"
                  onClick={handleAdd}
                >
                  <FaPlus />
                  Add First Interview
                </button>

              </div>

            ) : (

              <table className="interviews-table">

                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Interview</th>
                    <th>Company</th>
                    <th>Position</th>
                    <th className="interview-actions-heading">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {interviews.map((item, index) => (

                    <tr key={item._id}>

                      <td>
                        <span className="interview-serial">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </td>

                      <td>

                        <div className="interview-person-cell">

                          <div className="interview-avatar">

                            {item.Image ? (
                              <img
                                src={getImageUrl(item.Image)}
                                alt={item.Name}
                              />
                            ) : (
                              <FaUserTie />
                            )}

                          </div>

                          <div>
                            <strong>{item.Name}</strong>

                            <span>
                              Interview Story
                            </span>
                          </div>

                        </div>

                      </td>

                      <td>

                        <div className="company-cell">
                          <FaBuilding />
                          {item.CompanyName}
                        </div>

                      </td>

                      <td>

                        <span className="position-badge">
                          {item.Position}
                        </span>

                      </td>

                      <td>

                        <div className="interview-actions">

                          <button
                            type="button"
                            className="view-button"
                            onClick={() => handleView(item)}
                            title="View Interview"
                          >
                            <FaEye />
                            <span>View</span>
                          </button>

                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => handleEdit(item)}
                            title="Edit Interview"
                          >
                            <FaEdit />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => handleDelete(item._id)}
                            title="Delete Interview"
                          >
                            <FaTrash />
                            <span>Delete</span>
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

export default AllInterviews;