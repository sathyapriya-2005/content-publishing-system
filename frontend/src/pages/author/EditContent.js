import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import StatusBadge from '../../components/StatusBadge';
import { getContentById, updateContent, submitContent } from '../../services/content.service';
import './ContentForm.css';

const EditContent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '' });
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await getContentById(id);
        const c = res.data.content;
        setContent(c);

        // ⚠ Block editing published content on the frontend too
        if (c.status === 'published') {
          toast.error('Published content cannot be edited.');
          navigate('/author/dashboard');
          return;
        }

        setForm({ title: c.title, body: c.body });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Content not found.');
        navigate('/author/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [id, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) { toast.error('Title must be at least 3 characters.'); return; }
    if (form.body.trim().length < 10) { toast.error('Body must be at least 10 characters.'); return; }

    setSaving(true);
    try {
      await updateContent(id, { title: form.title.trim(), body: form.body.trim() });
      toast.success('Content updated successfully!');
      navigate('/author/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update content.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForReview = async () => {
    setSaving(true);
    try {
      // Save first, then submit
      await updateContent(id, { title: form.title.trim(), body: form.body.trim() });
      await submitContent(id);
      toast.success('Content saved and submitted for review!');
      navigate('/author/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="dashboard-layout">
      <Navbar />
      <div className="loading-state">Loading content...</div>
    </div>
  );

  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="dashboard-main">
        <div className="form-container">
          <div className="form-header">
            <Link to="/author/dashboard" className="back-link">← Back to Dashboard</Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h1>Edit Content</h1>
              {content && <StatusBadge status={content.status} />}
            </div>
            <p>Update your content below</p>
          </div>

          {content?.status === 'rejected' && content.rejectionReason && (
            <div className="rejection-banner">
              <strong>⚠ Rejection Reason:</strong> {content.rejectionReason}
              <p style={{ marginTop: '4px', fontSize: '0.8rem', opacity: 0.8 }}>
                Edit your content and resubmit for review.
              </p>
            </div>
          )}

          <form onSubmit={handleSave} className="content-form">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter a compelling title..."
                required
                maxLength={200}
              />
              <span className="char-count">{form.title.length}/200</span>
            </div>

            <div className="form-group">
              <label htmlFor="body">Content Body *</label>
              <textarea
                id="body"
                name="body"
                value={form.body}
                onChange={handleChange}
                placeholder="Write your content here..."
                required
                rows={14}
              />
              <span className="char-count">{form.body.length} characters</span>
            </div>

            <div className="form-actions">
              <Link to="/author/dashboard" className="btn-secondary">Cancel</Link>
              <button type="submit" className="btn-secondary btn-save" disabled={saving}>
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
              {content?.status !== 'submitted' && (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={saving}
                  onClick={handleSubmitForReview}
                >
                  {saving ? 'Submitting...' : 'Save & Submit for Review'}
                </button>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default EditContent;
