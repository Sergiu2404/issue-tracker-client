import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { issuesApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './NewIssuePage.css';

export default function NewIssuePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  if (!user) {
    return (
      <main className="new-page">
        <div className="new-inner">
          <div className="auth-required">
            <span className="auth-icon"></span>
            <h2>Sign in required</h2>
            <p>You must be signed in to submit a report</p>
            <button className="btn-primary" onClick={() => navigate('/auth')}>
              Sign in
            </button>
          </div>
        </div>
      </main>
    );
  }

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setError('Only jpg and png accepted');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10 MB');
      return;
    }
    setError('');
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const fakeEvent = { target: { files: [file] } };
      handleFile(fakeEvent);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title required');
    if (!form.description.trim()) return setError('Description required.');
    if (!form.location.trim()) return setError('Location required.');
    if (!image) return setError('Please upload an image');

    setError('');
    setSubmitting(true);
    try {
      const created = await issuesApi.create({
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        image,
      });
      // navigate(`/`);
      navigate(`/issues/${created.id}`);
    } catch (err) {
      const msg = err?.response?.data?.message || 'submission failed, please try again';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="new-page fade-up">
      <div className="new-inner">
        <div className="new-header">
          <h1 className="new-title">Submit a Report</h1>
          <p className="new-sub">
            Document the issue with a photo. A thumbnail will be auto-generated,
            the original image remains accessible via the thumbnail
          </p>
        </div>

        <form className="new-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="form-error-banner">
              <span>⚠</span> {error}
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="title">Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              className="form-input"
              placeholder="Short description of the issue"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="location">Location *</label>
            <input
              id="location"
              name="location"
              type="text"
              className="form-input"
              placeholder="Street address or area name"
              value={form.location}
              onChange={handleChange}
              maxLength={200}
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              className="form-textarea"
              placeholder="Describe the issue in detail…"
              value={form.description}
              onChange={handleChange}
              rows={5}
              maxLength={2000}
              disabled={submitting}
            />
            <span className="char-count">{form.description.length}/2000</span>
          </div>

          <div className="form-field">
            <label className="form-label">Image * <span className="form-label-note">(jpg or png, max 10 MB)</span></label>

            <div
              className={`drop-zone ${preview ? 'drop-zone-has-preview' : ''}`}
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => !preview && fileRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && fileRef.current?.click()}
            >
              {preview ? (
                <div className="drop-preview">
                  <img src={preview} alt="preview" className="drop-preview-img" />
                  <div className="drop-preview-actions">
                    <button
                      type="button"
                      className="btn-change-img"
                      onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}
                    >
                      Change image
                    </button>
                    <p className="drop-preview-name">{image?.name}</p>
                  </div>
                </div>
              ) : (
                <div className="drop-placeholder">
                  <p className="drop-text">Drop image here or <span className="drop-link">browse</span></p>
                  <p className="drop-hint">JPG or PNG - max 10 MB</p>
                </div>
              )}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              style={{ display: 'none' }}
              onChange={handleFile}
              disabled={submitting}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16 }} />
                  Uploading…
                </>
              ) : 'Submit Report'}
            </button>
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/')}
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
