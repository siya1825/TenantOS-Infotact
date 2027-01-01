import { useState } from 'react'
import './RoleManagement.css'

function RoleManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [roleName, setRoleName] = useState('')
  const [createdRoles, setCreatedRoles] = useState([])

  const closeForm = () => {
    setShowCreateForm(false)
    setRoleName('')
  }

  const handleCreateRole = () => {
    const name = roleName.trim()

    if (!name) return

    setCreatedRoles((previous) => [...previous, name])
    closeForm()
  }

  return (
    <section className="role-content">
      <div className="role-heading">
        <div>
          <p className="eyebrow">ACCESS CONTROL</p>
          <h1>Role Management</h1>
          <p className="role-description">
            Manage workspace roles and organize access across your team.
          </p>
        </div>

        <button
          className="create-role-btn"
          onClick={() => setShowCreateForm(true)}
        >
          + Create New Role
        </button>
      </div>

      <div className="role-info-banner">
        <div className="info-icon">i</div>
        <div>
          <strong>Manage access with confidence</strong>
          <p>
            Create and organize roles for your organization from one place.
          </p>
        </div>
      </div>

      <section className="role-workspace-card">
        <div className="workspace-card-header">
          <div>
            <h2>Role Management Workspace</h2>
            <p>Your role management area is ready.</p>
          </div>
          <span className="status-pill">UI Preview</span>
        </div>

        {createdRoles.length === 0 ? (
          <div className="role-empty-state">
            <div className="empty-icon">♙</div>
            <h3>Start managing your roles</h3>
            <p>
              Create a role to organize responsibilities within your workspace.
            </p>
            <button
              className="secondary-create-btn"
              onClick={() => setShowCreateForm(true)}
            >
              + Create Your First Role
            </button>
          </div>
        ) : (
          <div className="created-roles-list">
            {createdRoles.map((role, index) => (
              <div className="created-role-item" key={`${role}-${index}`}>
                <div>
                  <strong>{role}</strong>
                  <p>New workspace role</p>
                </div>
                <span className="status-pill">UI Preview</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {showCreateForm && (
        <div className="role-modal-overlay">
          <div className="role-modal">
            <button
              className="modal-close"
              onClick={closeForm}
              aria-label="Close"
            >
              ×
            </button>

            <h2>Create New Role</h2>
            <p>
              This is a frontend preview. Roles are not saved to the backend.
            </p>

            <label htmlFor="role-name">Role Name</label>
            <input
              id="role-name"
              type="text"
              placeholder="Enter role name"
              value={roleName}
              onChange={(event) => setRoleName(event.target.value)}
            />

            <div className="modal-actions">
              <button className="cancel-btn" onClick={closeForm}>
                Cancel
              </button>

              <button
                className="create-role-btn"
                onClick={handleCreateRole}
                disabled={!roleName.trim()}
              >
                Create Role
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default RoleManagement