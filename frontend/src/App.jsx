import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const EMPTY_FORM = {
  title: '',
  description: '',
  githubUrl: '',
  deployUrl: '',
  techStack: 'MERN',
  status: 'Live',
};

export default function App() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  async function fetchProjects(query = '') {
    try {
      setLoading(true);
      setError('');
      const url = query.trim()
        ? `${API_BASE}/projects?search=${encodeURIComponent(query.trim())}`
        : `${API_BASE}/projects`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Could not load projects from server.');
      }
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      setError(
        `${err.message} Make sure the backend server is running on port 5000.`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      setSaving(true);
      const isEditing = Boolean(editingId);
      const url = isEditing
        ? `${API_BASE}/projects/${editingId}`
        : `${API_BASE}/projects`;

      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to save project.');
      }

      setMessage(isEditing ? 'Project updated!' : 'Project link added!');
      setForm(EMPTY_FORM);
      setEditingId(null);
      await fetchProjects(search);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(project) {
    setEditingId(project._id);
    setForm({
      title: project.title || '',
      description: project.description || '',
      githubUrl: project.githubUrl || '',
      deployUrl: project.deployUrl || '',
      techStack: project.techStack || 'MERN',
      status: project.status || 'Live',
    });
    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this project link?')) return;
    try {
      setError('');
      setMessage('');
      const res = await fetch(`${API_BASE}/projects/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to delete project.');
      }
      setMessage('Project deleted.');
      await fetchProjects(search);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCopy(project) {
    try {
      await navigator.clipboard.writeText(project.deployUrl);
      setCopiedId(project._id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setError('Could not copy link to clipboard.');
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchProjects(search);
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>GitHub Deploy Links</h1>
          <p>Simple MERN app to save and share your GitHub &amp; live project URLs.</p>
        </div>
        <span className="stats-badge">
          {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
        </span>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <section className="card form-card">
        <h2>{editingId ? 'Edit Project Link' : 'Add New Project Link'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="title">Project Title *</label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="e.g. Portfolio Website"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="techStack">Tech Stack</label>
              <input
                id="techStack"
                name="techStack"
                type="text"
                placeholder="e.g. React, Node, MongoDB"
                value={form.techStack}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="githubUrl">GitHub Repo URL *</label>
              <input
                id="githubUrl"
                name="githubUrl"
                type="url"
                placeholder="https://github.com/username/repo"
                value={form.githubUrl}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="deployUrl">Live Deploy URL *</label>
              <input
                id="deployUrl"
                name="deployUrl"
                type="url"
                placeholder="https://my-project.vercel.app"
                value={form.deployUrl}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Live">Live</option>
                <option value="Building">Building</option>
                <option value="Paused">Paused</option>
              </select>
            </div>

            <div className="form-group full">
              <label htmlFor="description">Short Description</label>
              <textarea
                id="description"
                name="description"
                rows={2}
                placeholder="What does this project do?"
                value={form.description}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Project'
                  : '+ Add Project'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <form className="toolbar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          className="search-input"
          placeholder="Search by title, description, or tech stack..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-secondary">
          Search
        </button>
        {search && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearch('');
              fetchProjects('');
            }}
          >
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <div className="card empty-state">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="card empty-state">
          No projects found. Add your first GitHub deploy link above!
        </div>
      ) : (
        <section className="grid">
          {projects.map((project) => (
            <article key={project._id} className="card project-card">
              <div>
                <div className="project-top">
                  <h3 className="project-title">{project.title}</h3>
                  <span
                    className={`status-pill status-${(
                      project.status || 'Live'
                    ).toLowerCase()}`}
                  >
                    {project.status || 'Live'}
                  </span>
                </div>
                {project.description && (
                  <p className="project-desc">{project.description}</p>
                )}
                {project.techStack && (
                  <span className="tech-tag">{project.techStack}</span>
                )}
              </div>

              <div className="project-links">
                <a
                  href={project.deployUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  Live Demo
                </a>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  GitHub Repo
                </a>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCopy(project)}
                >
                  {copiedId === project._id ? 'Copied!' : 'Copy Link'}
                </button>
              </div>

              <div className="project-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleEdit(project)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(project._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
