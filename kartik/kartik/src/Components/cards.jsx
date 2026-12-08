import React, { useEffect, useState } from 'react';
import './cards.css';

function Cards() {
  const API_URL = process.env.REACT_APP_API_URL;

  const [stats, setStats] = useState({
    blogs: 0,
    interviews: 0,
    insights: 0,
    categories: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        const [
          blogsResponse,
          interviewsResponse,
          insightsResponse,
          categoriesResponse
        ] = await Promise.all([
          fetch(`${API_URL}/api/blogs`),
          fetch(`${API_URL}/api/interviews`),
          fetch(`${API_URL}/api/insights`),
          fetch(`${API_URL}/api/Categorys`)
        ]);

        if (
          !blogsResponse.ok ||
          !interviewsResponse.ok ||
          !insightsResponse.ok ||
          !categoriesResponse.ok
        ) {
          throw new Error('Failed to fetch dashboard data');
        }

        const blogsData = await blogsResponse.json();
        const interviewsData = await interviewsResponse.json();
        const insightsData = await insightsResponse.json();
        const categoriesData = await categoriesResponse.json();

        setStats({
          blogs: Array.isArray(blogsData) ? blogsData.length : 0,
          interviews: Array.isArray(interviewsData)
            ? interviewsData.length
            : 0,
          insights: Array.isArray(insightsData)
            ? insightsData.length
            : 0,
          categories: Array.isArray(categoriesData)
            ? categoriesData.length
            : 0
        });
      } catch (error) {
        console.error('Dashboard data error:', error);
        setError('Unable to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [API_URL]);

  const totalContent =
    stats.blogs +
    stats.interviews +
    stats.insights +
    stats.categories;

  const getPercentage = (value) => {
    if (totalContent === 0) return 0;
    return Math.round((value / totalContent) * 100);
  };

  const cardData = [
    {
      title: 'Total Blogs',
      count: stats.blogs,
      percentage: getPercentage(stats.blogs),
      icon: '✎',
      className: 'blog-card',
      description: 'Published blog posts'
    },
    {
      title: 'Total Interviews',
      count: stats.interviews,
      percentage: getPercentage(stats.interviews),
      icon: '♟',
      className: 'interview-card',
      description: 'Interview content'
    },
    {
      title: 'Total Insights',
      count: stats.insights,
      percentage: getPercentage(stats.insights),
      icon: '💡',
      className: 'insight-card',
      description: 'Insight articles'
    },
    {
      title: 'Categories',
      count: stats.categories,
      percentage: getPercentage(stats.categories),
      icon: '◆',
      className: 'category-card',
      description: 'Available categories'
    }
  ];

  return (
    <div className="dashboard-wrapper">

      {/* ================= HEADER ================= */}

      <div className="dashboard-title-section">
        <div>
          <p className="dashboard-small-title">
            CONTENT MANAGEMENT
          </p>

          <h2 className="dashboard-main-title">
            Dashboard Overview
          </h2>

          <p className="dashboard-subtitle">
            Manage and monitor your website content from one place.
          </p>
        </div>

        <div className="dashboard-status">
          <span className="status-dot"></span>
          System Active
        </div>
      </div>

      {/* ================= ERROR ================= */}

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* ================= STAT CARDS ================= */}

      <div className="stats-grid">

        {cardData.map((card) => (
          <div
            className={`stat-card ${card.className}`}
            key={card.title}
          >

            <div className="stat-card-top">

              <div className="stat-icon">
                {card.icon}
              </div>

              <div className="stat-percentage">
                {loading ? '--' : `${card.percentage}%`}
              </div>

            </div>

            <div className="stat-content">

              <p className="stat-label">
                {card.title}
              </p>

              <h3 className="stat-number">
                {loading ? '...' : card.count}
              </h3>

              <p className="stat-description">
                {card.description}
              </p>

            </div>

            <div className="stat-progress">
              <div
                className="stat-progress-bar"
                style={{
                  width: loading
                    ? '0%'
                    : `${card.percentage}%`
                }}
              ></div>
            </div>

          </div>
        ))}

      </div>

      {/* ================= TOTAL CONTENT ================= */}

      <div className="content-summary">

        <div className="summary-left">

          <p className="summary-label">
            TOTAL CONTENT
          </p>

          <h2 className="summary-number">
            {loading ? '...' : totalContent}
          </h2>

          <p className="summary-description">
            Total items currently managed through your CMS.
          </p>

        </div>

        <div className="summary-chart">

          {cardData.map((card) => (
            <div
              className="summary-row"
              key={card.title}
            >

              <div className="summary-row-info">

                <span className={`summary-dot ${card.className}`}>
                </span>

                <span className="summary-name">
                  {card.title}
                </span>

                <span className="summary-count">
                  {loading ? '--' : card.count}
                </span>

              </div>

              <div className="summary-progress">
                <div
                  className={`summary-progress-fill ${card.className}`}
                  style={{
                    width: loading
                      ? '0%'
                      : `${card.percentage}%`
                  }}
                ></div>
              </div>

            </div>
          ))}

        </div>

      </div>

      {/* ================= QUICK STATS ================= */}

      <div className="quick-section">

        <div className="section-heading">
          <div>
            <p className="dashboard-small-title">
              QUICK STATS
            </p>

            <h3>
              Content Breakdown
            </h3>
          </div>
        </div>

        <div className="quick-grid">

          <div className="quick-box">
            <span className="quick-box-title">
              Blogs
            </span>

            <strong>
              {loading ? '...' : stats.blogs}
            </strong>

            <small>
              {loading ? '--' : `${getPercentage(stats.blogs)}% of total`}
            </small>
          </div>

          <div className="quick-box">
            <span className="quick-box-title">
              Interviews
            </span>

            <strong>
              {loading ? '...' : stats.interviews}
            </strong>

            <small>
              {loading
                ? '--'
                : `${getPercentage(stats.interviews)}% of total`}
            </small>
          </div>

          <div className="quick-box">
            <span className="quick-box-title">
              Insights
            </span>

            <strong>
              {loading ? '...' : stats.insights}
            </strong>

            <small>
              {loading
                ? '--'
                : `${getPercentage(stats.insights)}% of total`}
            </small>
          </div>

          <div className="quick-box">
            <span className="quick-box-title">
              Categories
            </span>

            <strong>
              {loading ? '...' : stats.categories}
            </strong>

            <small>
              {loading
                ? '--'
                : `${getPercentage(stats.categories)}% of total`}
            </small>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Cards;