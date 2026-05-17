import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { issuesApi, badgeClass, STATUS_OPTIONS } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import ImageModal from "../components/ImageModal";
import "./IssueDetailPage.css";

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStatus, setEditingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [thumbErr, setThumbErr] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  // initial fetch
  useEffect(() => {
    let cancelled = false;
    issuesApi.getById(id)
      .then(data => {
        if (cancelled) return;
        setIssue(data);
        setSelectedStatus(data.status);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError("report not found or failed to load");
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [id]);

  // after image fails load from s3, wait 2s and fetch again issue
  // url in  db but lambda didnt save it to s3 yet
  useEffect(() => {
    if (!thumbFailed) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await issuesApi.getById(id);
        if (cancelled) return;
        setIssue(data);
        setThumbErr(false);    // reset, so <img> tries again
        setThumbFailed(false); // reset trigger
      } catch {
        if (!cancelled) setThumbFailed(false);
      }
    }, 2000);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [thumbFailed, id]);

  async function handleStatusSave() {
    setStatusLoading(true);
    setStatusError("");
    try {
      const updated = await issuesApi.updateStatus(id, selectedStatus);
      setIssue(updated);
      setEditingStatus(false);
    } catch {
      setStatusError("failed to update status field");
    } finally {
      setStatusLoading(false);
    }
  }

  async function handleDelete() {
    setDeleteLoading(true);
    try {
      await issuesApi.deleteIssue(id);
      navigate("/");
    } catch {
      setDeleteConfirm(false);
      setDeleteLoading(false);
      alert("delete failed, you can delete only your own reports");
    }
  }

  if (loading) return <div className="detail-loading"><div className="spinner" /> Loading report…</div>;
  if (error) return <div className="detail-error"><p>{error}</p><Link to="/" className="btn-back">Back to all reports</Link></div>;

  const isOwner = user && issue && user.sub && issue.userId === user.sub;
  const hasThumbnail = !!issue.thumbnailUrl && !thumbErr;

  return (
    <main className="detail-page fade-up">
      <div className="detail-inner">
        <Link to="/" className="btn-back">Back to all reports</Link>

        <div className="detail-card">
          <div className="detail-image-col">
            {hasThumbnail ? (
              <button
                className="detail-thumb-btn"
                onClick={() => setModalOpen(true)}
                title="Click to view original image"
                aria-label="View original image"
              >
                <img
                  src={issue.thumbnailUrl}
                  alt={issue.title}
                  className="detail-thumb"
                  onError={() => {
                    setThumbErr(true);
                    setThumbFailed(true); // triggers the polling useEffect
                  }}
                />
                <div className="detail-thumb-overlay">
                  <span className="detail-thumb-label">View original ⤢</span>
                </div>
              </button>
            ) : (
              <div className="detail-no-image">
                <span>📷</span>
                <span>
                  {issue.originalImageUrl && !issue.thumbnailUrl
                    ? "Generating thumbnail..."
                    : thumbFailed
                    ? "Loading thumbnail..."
                    : "No image"}
                </span>
              </div>
            )}
            {hasThumbnail && (
              <p className="detail-image-note">
                Thumbnail shown above (auto-generated 128px)<br />
                Click to load the full original
              </p>
            )}
          </div>

          <div className="detail-info-col">
            <div className="detail-meta">
              <span className={badgeClass(issue.status)}>{issue.status}</span>
              <span className="detail-date">{formatDate(issue.createdAt)}</span>
            </div>
            <h1 className="detail-title">{issue.title}</h1>
            <div className="detail-field">
              <span className="field-label">Location</span>
              <span className="field-value">{issue.location}</span>
            </div>
            <div className="detail-field">
              <span className="field-label">Reported by</span>
              <span className="field-value">{issue.userName}</span>
            </div>
            <div className="detail-field detail-field-desc">
              <span className="field-label">Description</span>
              <p className="field-value field-desc">{issue.description}</p>
            </div>

            {user && (
              <div className="detail-status-section">
                {!editingStatus ? (
                  <button className="btn-edit-status" onClick={() => { setEditingStatus(true); setStatusError(""); }}>
                    Change status
                  </button>
                ) : (
                  <div className="status-edit-form">
                    <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className="status-select">
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="btn-primary-sm" onClick={handleStatusSave} disabled={statusLoading}>
                      {statusLoading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : "Save"}
                    </button>
                    <button className="btn-ghost-sm" onClick={() => { setEditingStatus(false); setSelectedStatus(issue.status); }}>
                      Cancel
                    </button>
                    {statusError && <p className="status-error">{statusError}</p>}
                  </div>
                )}
              </div>
            )}

            {isOwner && (
              <div className="detail-delete-section">
                {!deleteConfirm ? (
                  <button className="btn-danger-ghost" onClick={() => setDeleteConfirm(true)}>Delete report</button>
                ) : (
                  <div className="delete-confirm">
                    <p>Are you sure? This cannot be undone.</p>
                    <button className="btn-danger" onClick={handleDelete} disabled={deleteLoading}>
                      {deleteLoading ? "Deleting..." : "Yes, delete permanently"}
                    </button>
                    <button className="btn-ghost-sm" onClick={() => setDeleteConfirm(false)}>Cancel</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {modalOpen && issue.originalImageUrl && (
        <ImageModal src={issue.originalImageUrl} onClose={() => setModalOpen(false)} />
      )}
    </main>
  );
}