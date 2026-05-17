import React, { useEffect } from 'react';
import './ImageModal.css';

export default function ImageModal({ src, onClose }) {
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className="modal-img-wrap">
          <img src={src} alt="Original image" className="modal-img" />
        </div>
        <p className="modal-hint">Original image,  click outside to close</p>
      </div>
    </div>
  );
}
