import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import StatusBadge from '../../components/StatusBadge';
import { getAllContent } from '../../services/content.service';
import './EditorDashboard.css';

const EditorDashboard = () => {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('submitted');
  const navigate = useNavigate();

  const fetchContent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllContent(filter === 'all' ? null : filter);
      setContents(res.data.contents);
    } catch {
      toast.error('Failed to load content.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchContent(); }, [fetchContent]);

  const stats = {
    submitted: 0,
    published: 0,
    rejected: 0,
    draft: 0,
  };

  // Fetch all for stats
  const [allContents, setAllContents] = useState([]);
  useEffect(() => {
    getAllContent(null).then((res) => setAllContents(res.data.contents)).catch(() => {});
  }, []);

  allContents.forEach((c) => { if (stats[c.status] !== undefined) stats[c.status]++; });

  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="dashboard-main">
        <div className="dashboard-container">
          <div className="dashboard-header">
            <div>
              <h1>Editorial Dashboard</h1>
              <p>Review, publish, or reject submitted content</p>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid editor-stats">
            {[
              { label: 'Pending Review', value: stats.submitted, color: '#d97706', status: 'submitted' },
              { label: 'Published', value: stats.published, color: '#059669', status: 'published' },
              { label: 'Rejected', value: stats.rejected, color: '#dc2626', status: 'rejected' },
              { label: 'Drafts', value: stats.draft, color: '#6b7280', status: 'draft' },
            ].map((s) => (
              <div
                key={s.label}
                className={`stat-card ${filter === s.status ? 'stat-active' : ''}`}
                onClick={() => setFilter(s.status)}
              >
                <span className="stat-value" style={{ color: s.color }}>{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Filter tabs */}
          <div className="filter-tabs">
            {[
              { key: 'submitted', label: 'Pending Review' },
              { key: 'published', label: 'Published' },
              { key: 'rejected', label: 'Rejected' },
              { key: 'draft', label: 'Drafts' },
              { key: 'all', label: 'All Content' },
            ].map((f) => (
              <button
                key={f.key}
                className={`filter-tab ${filter === f.key ? 'active' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Content list */}
          {loading ? (
            <div className="loading-state">Loading content...</div>
          ) : contents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No content here</h3>
              <p>
                {filter === 'submitted'
                  ? 'No content is pending review right now.'
                  : `No ${filter} content found.`}
              </p>
            </div>
          ) : (
            <div className="content-list">
              {contents.map((item) => (
                <div key={item._id} className="content-card editor-card">
                  <div className="content-card-header">
                    <div className="content-card-title">
                      <h3>{item.title}</h3>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="content-meta">
                      <span className="author-tag">by {item.author?.name}</span>
                      <span className="content-date">
                        {new Date(item.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>

                  <p className="content-preview">
                    {item.body.length > 200 ? item.body.substring(0, 200) + '...' : item.body}
                  </p>

                  {item.status === 'rejected' && item.rejectionReason && (
                    <div className="rejection-note">
                      <strong>Rejection reason:</strong> {item.rejectionReason}
                    </div>
                  )}

                  {item.status === 'published' && item.publishedAt && (
                    <div className="published-note">
                      Published {new Date(item.publishedAt).toLocaleDateString()}
                      {item.reviewedBy && ` by ${item.reviewedBy.name}`}
                    </div>
                  )}

                  <div className="content-card-actions">
                    {item.status === 'submitted' && (
                      <button
                        className="btn-action btn-review"
                        onClick={() => navigate(`/editor/review/${item._id}`)}
                      >
                        Review Content →
                      </button>
                    )}
                    {item.status !== 'submitted' && (
                      <button
                        className="btn-action btn-view"
                        onClick={() => navigate(`/editor/review/${item._id}`)}
                      >
                        View Details
                      </button>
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

export default EditorDashboard;
