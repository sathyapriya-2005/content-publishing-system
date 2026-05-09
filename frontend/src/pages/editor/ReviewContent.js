import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import StatusBadge from '../../components/StatusBadge';
import { getContentById, publishContent, rejectContent } from '../../services/content.service';
import './ReviewContent.css';

const ReviewContent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await getContentById(id);
        setContent(res.data.content);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Content not found.');
        navigate('/editor/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [id, navigate]);

  const handlePublish = async () => {
    if (!window.confirm('Publish this content? It will become immutable after publishing.')) return;
    setActionLoading(true);
    try {
      const res = await publishContent(id);
      setContent(res.data.content);
      toast.success('Content published successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason.');
      return;
    }
    setActionLoading(true);
    try {
      const res = await rejectContent(id, rejectionReason.trim());
      setContent(res.data.content);
      setShowRejectModal(false);
      toast.success('Content rejected. Author will be notified.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return (
    <div className="dashboard-layout">
      <Navbar />
      <div className="loading-state">Loading content...</div>
    </div>
  );

  if (!content) return null;

  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="dashboard-main">
        <div className="review-container">
          <div className="review-header">
            <Link to="/editor/dashboard" className="back-link">← Back to Dashboard</Link>
            <div className="review-title-row">
              <h1>Content Review</h1>
              <StatusBadge status={content.status} />
            </div>
          </div>

          <div className="review-layout">
            {/* Main content */}
            <div className="review-content">
              <div className="content-view-card">
                <h2 className="content-title">{content.title}</h2>
                <div className="content-body">{content.body}</div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="review-sidebar">
              {/* Metadata */}
              <div className="sidebar-card">
                <h3>Details</h3>
                <div className="meta-list">
                  <div className="meta-item">
                    <span className="meta-label">Author</span>
                    <span className="meta-value">{content.author?.name}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Email</span>
                    <span className="meta-value">{content.author?.email}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Status</span>
                    <StatusBadge status={content.status} />
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Created</span>
                    <span className="meta-value">
                      {new Date(content.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </span>
                  </div>
                  {content.publishedAt && (
                    <div className="meta-item">
                      <span className="meta-label">Published</span>
                      <span className="meta-value">
                        {new Date(content.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {content.reviewedBy && (
                    <div className="meta-item">
                      <span className="meta-label">Reviewed by</span>
                      <span className="meta-value">{content.reviewedBy.name}</span>
                    </div>
                  )}
                  <div className="meta-item">
                    <span className="meta-label">Word count</span>
                    <span className="meta-value">
                      {content.body.split(/\s+/).filter(Boolean).length} words
                    </span>
                  </div>
                </div>
              </div>

              {/* Rejection reason */}
              {content.status === 'rejected' && content.rejectionReason && (
                <div className="sidebar-card rejection-card">
                  <h3>Rejection Reason</h3>
                  <p>{content.rejectionReason}</p>
                </div>
              )}

              {/* Published immutability notice */}
              {content.status === 'published' && (
                <div className="sidebar-card published-card">
                  <h3>🔒 Immutable</h3>
                  <p>This content has been published and cannot be edited by anyone.</p>
                </div>
              )}

              {/* Actions */}
              {content.status === 'submitted' && (
                <div className="sidebar-card actions-card">
                  <h3>Actions</h3>
                  <p className="action-hint">Review the content carefully before taking action.</p>
                  <div className="action-buttons">
                    <button
                      className="btn-publish"
                      onClick={handlePublish}
                      disabled={actionLoading}
                    >
                      ✓ Publish Content
                    </button>
                    <button
                      className="btn-reject"
                      onClick={() => setShowRejectModal(true)}
                      disabled={actionLoading}
                    >
                      ✗ Reject Content
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Reject Content</h2>
              <button className="modal-close" onClick={() => setShowRejectModal(false)}>✕</button>
            </div>
            <p className="modal-desc">
              Provide a clear reason so the author can improve their content.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., The content lacks sufficient detail and needs more examples..."
              rows={5}
              className="modal-textarea"
              autoFocus
            />
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowRejectModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                className="btn-reject-confirm"
                onClick={handleReject}
                disabled={actionLoading || !rejectionReason.trim()}
              >
                {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewContent;
