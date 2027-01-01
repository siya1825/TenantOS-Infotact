
import { useEffect, useState } from 'react'
import './Projects.css'
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from './services/projectService'

function Projects() {
  const [projects, setProjects] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadProjects() {
    try {
      setLoading(true)
      setError('')
      const data = await getProjects()
      setProjects(data.projects || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  function resetForm() {
    setName('')
    setDescription('')
    setEditingId(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!name.trim()) {
      setError('Please enter a project name.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      if (editingId) {
        await updateProject(editingId, {
          name,
          description,
        })
        setMessage('Project updated successfully.')
      } else {
        await createProject({
          name,
          description,
        })
        setMessage('Project created successfully.')
      }

      resetForm()
      await loadProjects()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function handleEdit(project) {
    setEditingId(project._id)
    setName(project.name)
    setDescription(project.description || '')
    setError('')
    setMessage('')
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project?'
    )

    if (!confirmed) return

    try {
      setError('')
      setMessage('')
      await deleteProject(id)
      setMessage('Project deleted successfully.')
      await loadProjects()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleStatusChange(project) {
    try {
      setError('')
      setMessage('')

      const newStatus =
        project.status === 'completed' ? 'active' : 'completed'

      await updateProject(project._id, {
        status: newStatus,
      })

      setMessage('Project status updated.')
      await loadProjects()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="projects-page">
      <div className="projects-heading">
        <div>
          <h1>Projects</h1>
          <p>Manage all your organization's projects in one place.</p>
        </div>

        <span className="project-count">
          {projects.length} Projects
        </span>
      </div>

      <section className="project-form-card">
        <h2>{editingId ? 'Edit Project' : 'Create New Project'}</h2>

        <form onSubmit={handleSubmit}>
          <label>Project Name</label>
          <input
            type="text"
            placeholder="Enter project name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            placeholder="Enter project description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows="3"
          />

          <div className="project-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Project'
                  : 'Create Project'}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-project-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {error && <p className="project-error">{error}</p>}
      {message && <p className="project-success">{message}</p>}

      <section className="project-list-section">
        <h2>All Projects</h2>

        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="empty-projects">
            <h3>No projects yet</h3>
            <p>Create your first project using the form above.</p>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project._id}>
                <div className="project-card-top">
                  <h3>{project.name}</h3>
                  <span
                    className={`project-status ${project.status}`}
                  >
                    {project.status}
                  </span>
                </div>

                <p className="project-description">
                  {project.description || 'No description added.'}
                </p>

                <div className="project-card-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(project)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(project)}
                  >
                    Mark as {project.status === 'completed' ? 'Active' : 'Completed'}
                  </button>

                  <button
                    type="button"
                    className="delete-project-button"
                    onClick={() => handleDelete(project._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Projects
