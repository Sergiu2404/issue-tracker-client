import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { badgeClass } from '../services/api';
import ImageModal from './ImageModal';
import './IssueCard.css';

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function IssueCard({ issue }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [thumbErr, setThumbErr] = useState(false);

  const hasThumbnail = !!issue.thumbnailUrl && !thumbErr;

  return (
    <>
      <article className="issue-card fade-up">
        {/* Thumbnail — clicking opens the original */}
        <div className="issue-card-image-col">
          {hasThumbnail ? (
            <button
              className="thumb-btn"
              onClick={() => setModalOpen(true)}
              title="Click to view full image"
              aria-label="View original image"
            >
              <img
                src={issue.thumbnailUrl}
                alt={issue.title}
                className="thumb-img"
                onError={() => setThumbErr(true)}
              />
              <span className="thumb-overlay">
                <span className="thumb-overlay-icon">open</span>
              </span>
            </button>
          ) : (
            <div className="thumb-placeholder">
              <span className="thumb-placeholder-icon">photo</span>
            </div>
          )}
        </div>

        <div className="issue-card-body">
          <div className="issue-card-meta">
            <span className={badgeClass(issue.status)}>{issue.status}</span>
            <span className="issue-card-date">{formatDate(issue.createdAt)}</span>
          </div>

          <Link to={`/issues/${issue.id}`} className="issue-card-title">
            {issue.title}
          </Link>

          <p className="issue-card-desc">{issue.description}</p>

          <div className="issue-card-footer">
            <span className="issue-card-location">
              {issue.location}
            </span>
            <span className="issue-card-author">by {issue.userName}</span>
          </div>
        </div>
      </article>

      {modalOpen && issue.originalImageUrl && (
        <ImageModal
          src={issue.originalImageUrl}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}