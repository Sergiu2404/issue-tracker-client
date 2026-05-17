import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { issuesApi } from '../services/api';
import IssueCard from '../components/IssueCard';
import { useAuth } from '../contexts/AuthContext';
import './HomePage.css';

export default function HomePage() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    issuesApi.getAll()
      .then(setIssues)
      .catch(() => setError('Failed to load reports. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="home-page">
      {/* Hero strip */}
      <section className="home-hero">
        <div className="hero-inner">
          <div className="hero-text">
            <h1 className="hero-title">Community Issue Reports</h1>
            <p className="hero-sub">
              Submit and track local issues. Thumbnail previews load instantly —
              click any image to view the full original.
            </p>
          </div>
          {user && (
            <Link to="/new" className="hero-cta">
              + New Report
            </Link>
          )}
        </div>

        {/* Stats bar */}
        <div className="stats-bar">
          <div className="stat">
            <span className="stat-num">{issues.length}</span>
            <span className="stat-label">total reports</span>
          </div>
          <div className="stat">
            <span className="stat-num">
              {issues.filter(i => i.status?.toLowerCase() === 'pending').length}
            </span>
            <span className="stat-label">pending</span>
          </div>
          <div className="stat">
            <span className="stat-num">
              {issues.filter(i => i.status?.toLowerCase() === 'fixed').length}
            </span>
            <span className="stat-label">fixed</span>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="home-content">
        {loading && (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading reports…</span>
          </div>
        )}

        {!loading && error && (
          <div className="error-banner">
            <span>⚠</span> {error}
          </div>
        )}

        {!loading && !error && issues.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No reports yet</h3>
            <p>Be the first to submit a local issue.</p>
            {user ? (
              <Link to="/new" className="btn-primary">Submit a Report</Link>
            ) : (
              <Link to="/auth" className="btn-primary">Sign in to Submit</Link>
            )}
          </div>
        )}

        {!loading && !error && issues.length > 0 && (
          <div className="issues-list">
            {issues.map((issue, i) => (
              <div key={issue.id} style={{ animationDelay: `${i * 40}ms` }}>
                <IssueCard issue={issue} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}