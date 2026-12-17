import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import './AllInsights.css';
import AddInsight from './AddInsight';
import {
  getAuthHeaders,
  getRoleDeniedMessage,
  hasPermission
} from '../utils/rbac';

function AllInsights() {
  const [Insights, setInsights] = useState([]);
  const [selectedInsight, setSelectedInsight] = useState(null);
  const [editInsightData, setEditInsightData] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL;

  const getImageUrl = (image) => {
    if (!image) return '';

    // New Cloudinary images
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }

    // Old images stored on backend
    return `${API_URL}/uploads/insights/${image}`;
  };

  useEffect(() => {
    fetchInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInsights = async () => {
    try {
      const res = await fetch(`${API_URL}/api/insights`);
      const data = await res.json();
      setInsights(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching insights:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!hasPermission('delete')) {
      alert(getRoleDeniedMessage('delete insights'));
      return;
    }

    if (window.confirm('Are you sure to delete?')) {
      try {
        const res = await fetch(
          `${API_URL}/api/insights/${id}`,
          {
            method: 'DELETE',
            headers: getAuthHeaders(),
          }
        );

        const data = await res.json();

        if (!res.ok) {
          alert(data.message || data.error || 'Delete failed!');
          return;
        }

        fetchInsights();
        alert('Insights deleted successfully!');
      } catch (err) {
        alert('Delete failed!');
      }
    }
  };

  const handleView = (Insight) => {
    setSelectedInsight(Insight);
    setEditInsightData(null);
  };

  const handleBack = () => {
    setSelectedInsight(null);
    setEditInsightData(null);
    fetchInsights();
  };

  const handleEdit = (Insight) => {
    if (!hasPermission('edit')) {
      alert(getRoleDeniedMessage('edit insights'));
      return;
    }
    setEditInsightData(Insight);
    setSelectedInsight(null);
  };

  const handleInsightSubmit = () => {
    fetchInsights();
    setEditInsightData(null);
  };

  return (
    <div className="all-Insights-container">

      {selectedInsight ? (

        <div className="Insight-detail-card">

          <div className="Insight-detail-content">

            <div className="Insight-text-details">

              <h2>
                {selectedInsight.AuthorName}
              </h2>

              <p>
                <strong>Title:</strong>{' '}
                {selectedInsight.Title}
              </p>

              <p>
                <strong>Heading:</strong>{' '}
                {selectedInsight.Heading}
              </p>

            </div>

            {selectedInsight.Image && (
              <div className="Insight-image-container-right">

                <img
                  src={getImageUrl(selectedInsight.Image)}
                  alt={selectedInsight.Title}
                  className="Insight-detail-image-passport"
                />

              </div>
            )}

          </div>

          <div className="Insight-description">

            <h3>Description:</h3>

            <div
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(selectedInsight.Description || '')
              }}
            />

          </div>

          <div className="button-bottom-right-container">

            <button
              className="back-button"
              onClick={handleBack}
            >
              &laquo; Back to List
            </button>

          </div>

        </div>

      ) : editInsightData ? (

        <AddInsight
          existingInsight={editInsightData}
          onInsightSubmit={handleInsightSubmit}
          onCancel={handleBack}
        />

      ) : (

        <>

          <h2>All Insights</h2>

          {Insights.length === 0 ? (

            <p>No Insights found</p>

          ) : (

            <table className="Insights-table">

              <thead>

                <tr>
                  <th>Sr. No.</th>
                  <th>Author Name</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {Insights.map((item, idx) => (

                  <tr key={item._id}>

                    <td>{idx + 1}</td>

                    <td>{item.AuthorName}</td>

                    <td>

                      <button
                        className="view-button"
                        onClick={() => handleView(item)}
                      >
                        View
                      </button>

                      <button
                        className="edit-button"
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(item._id)}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </>

      )}

    </div>
  );
}

export default AllInsights;