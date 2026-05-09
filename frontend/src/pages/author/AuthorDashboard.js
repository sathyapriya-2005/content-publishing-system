import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import StatusBadge from '../../components/StatusBadge';
import { getMyContent, submitContent, deleteContent } from '../../services/content.service';
import './AuthorDashboard.css';

const AuthorDashboard = () => {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const fetchContent = useCallback(async () => {
    try {
      const res = await getMyContent();
      setContents(res.data.contents);
    } catch {
      toast.error('Failed to load your content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchContent(); }, [fetchContent]);

  const handleSubmit = async (id) => {
    try {
      await submitContent(id);
      toast.success('Content submitted for review!');
      fetchContent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this content? This cannot be undone.')) return;
    try {
      await deleteContent(id);
      toast.success('Content deleted.');
      fetchContent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete.');
    }
  };

  const filtered = filter === 'all' ? contents : contents.filter((c) => c.status === filter);

  const stats = {
    total: contents.length,
    draft: contents.filter((c) => c.status === 'draft').length,
    submitted: contents.filter((c) => c.status === 'submitted').length,
    published: contents.filter((c) => c.status === 'published').length,
    rejected: contents.filter((c) => c.status === 'rejected').length,
  };

  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="dashboard-main">
        <div className="dashboard-container">
          {/* Header */}
          <div className="dashboard-header">
            <div>
              <h1>My Content</h1>
              <p>Manage your drafts and track publication status</p>
            </div>
            <Link to="/author/create" className="btn-primary btn-create">
              + New Content
            </Link>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            {[
              { label: 'Total', value: stats.total, color: '#4f46e5' },
              { label: 'Drafts', value: stats.draft, color: '#6b7280' },
              { label: 'Submitted', value: stats.submitted, color: '#d97706' },
              { label: 'Published', value: stats.published, color: '#059669' },
              { label: 'Rejected', value: stats.rejected, color: '#dc2626' },
            ].map((s) => (
              <div key={s.label} className="stat-card" onClick={() => setFilter(s.label.toLowerCase() === 'total' ? 'all' : s.label.toLowerCase())}>
                <span className="stat-value" style={{ color: s.color }}>{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Filter tabs */}
          <div className="filter-tabs">
            {['all', 'draft', 'submitted', 'published', 'rejected'].map((f) => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                <span className="tab-count">
                  {f === 'all' ? contents.length : contents.filter((c) => c.status === f).length}
                </span>
              </button>
            ))}
          </div>

          {/* Content list */}
          {loading ? (
            <div className="loading-state">Loading your content...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No content here</h3>
              <p>{filter === 'all' ? "You haven't created any content yet." : `No ${filter} content.`}</p>
              {filter === 'all' && (
                <Link to="/author/create" className="btn-primary">Create your first piece</Link>
              )}
            </div>
          ) : (
            <div className="content-list">
              {filtered.map((item) => (
                <div key={item._id} className="content-card">
                  <div className="content-card-header">
                    <div className="content-card-title">
                      <h3>{item.title}</h3>
                      <StatusBadge status={item.status} />
                    </div>
                    <span className="content-date">
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric'
                      })}
                    </span>
                  </div>

                  <p className="content-preview">
                    {item.body.length > 150 ? item.body.substring(0, 150) + '...' : item.body}
                  </p>

                  {item.status === 'rejected' && item.rejectionReason && (
                    <div className="rejection-note">
                      <strong>Rejection reason:</strong> {item.rejectionReason}
                    </div>
                  )}

                  {item.status === 'published' && item.publishedAt && (
                    <div className="published-note">
                      Published on {new Date(item.publishedAt).toLocaleDateString()}
                      {item.reviewedBy && ` by ${item.reviewedBy.name}`}
                    </div>
                  )}

                  <div className="content-card-actions">
                    {['draft', 'rejected'].includes(item.status) && (
                      <>
                        <button
                          className="btn-action btn-edit"
                          onClick={() => navigate(`/author/edit/${item._id}`)}
                        >
                          Edit
                        </button>
                        {item.status === 'draft' && (
                          <button
                            className="btn-action btn-submit"
                            onClick={() => handleSubmit(item._id)}
                          >
                            Submit for Review
                          </button>
                        )}
                        <button
                          className="btn-action btn-delete"
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {item.status === 'published' && (
                      <span className="immutable-note">🔒 Published – read only</span>
                    )}
                    {item.status === 'submitted' && (
                      <span className="pending-note">⏳ Awaiting editor review</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AuthorDashboard;
