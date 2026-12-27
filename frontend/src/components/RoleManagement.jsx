import { useState } from 'react'
import './RoleManagement.css'

function RoleManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [roleName, setRoleName] = useState('')

  const closeForm = () => {
    setShowCreateForm(false)
    setRoleName('')
  }

  return (
    <div className="role-dashboard">
      <aside className="role-sidebar">
        <div className="role-brand">
          <div className="brand-icon">T</div>
          <span>TenantOS</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="role-nav">
          <a href="/" className="nav-item">â–¦ Dashboard</a>
          <a href="/roles" className="nav-item active">â™™ Role Management</a>
          <a href="#" className="nav-item">â™§ Users</a>
          <a href="#" className="nav-item">âš™ Settings</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Admin User</strong>
            <small>Workspace Admin</small>
          </div>
        </div>
      </aside>

      <main className="role-main">
        <header className="role-topbar">
          <span>Workspace / Role Management</span>
          <div className="topbar-profile">
            <span className="notification">â™§</span>
            <div className="admin-avatar">A</div>
          </div>
        </header>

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

            <div className="role-empty-state">
              <div className="empty-icon">â™™</div>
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
          </section>

          {showCreateForm && (
            <div className="role-modal-overlay">
              <div className="role-modal">
                <button
                  className="modal-close"
                  onClick={closeForm}
                  aria-label="Close"
                >
                  Ã—
                </button>

                <h2>Create New Role</h2>
                <p>This is a UI preview. Role saving is not connected to an API.</p>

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
                    onClick={closeForm}
                    disabled={!roleName.trim()}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default RoleManagement
