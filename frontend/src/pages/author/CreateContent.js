import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { createContent } from '../../services/content.service';
import './ContentForm.css';

const CreateContent = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '' });
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('draft'); // 'draft' or 'submit'

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      toast.error('Title must be at least 3 characters.');
      return;
    }
    if (form.body.trim().length < 10) {
      toast.error('Body must be at least 10 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await createContent({ title: form.title.trim(), body: form.body.trim() });
      const contentId = res.data.content._id;

      if (action === 'submit') {
        // Import submitContent inline to avoid circular deps
        const { submitContent } = await import('../../services/content.service');
        await submitContent(contentId);
        toast.success('Content created and submitted for review!');
      } else {
        toast.success('Draft saved successfully!');
      }
      navigate('/author/dashboard');
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors?.length) {
        errors.forEach((e) => toast.error(e.msg));
      } else {
        toast.error(err.response?.data?.message || 'Failed to create content.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="dashboard-main">
        <div className="form-container">
          <div className="form-header">
            <Link to="/author/dashboard" className="back-link">← Back to Dashboard</Link>
            <h1>Create New Content</h1>
            <p>Write your content and save as draft or submit for review</p>
          </div>

          <form onSubmit={handleSubmit} className="content-form">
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
              <Link to="/author/dashboard" className="btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn-secondary btn-save"
                disabled={loading}
                onClick={() => setAction('draft')}
              >
                {loading && action === 'draft' ? 'Saving...' : 'Save as Draft'}
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                onClick={() => setAction('submit')}
              >
                {loading && action === 'submit' ? 'Submitting...' : 'Save & Submit for Review'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateContent;
