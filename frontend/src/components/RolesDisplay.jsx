
import './RolesDisplay.css'

const roles = [
  {
    name: 'Admin',
    description: 'Complete access to manage the organization, users and settings.',
    icon: '🛡️',
    permissions: ['View', 'Create', 'Edit', 'Delete', 'Manage Users'],
    access: 'Full Access',
  },
  {
    name: 'Manager',
    description: 'Manage team activities, monitor work and coordinate employees.',
    icon: '👥',
    permissions: ['View', 'Create', 'Edit', 'Manage Team'],
    access: 'Management Access',
  },
  {
    name: 'Employee',
    description: 'Access assigned workspace features and perform daily tasks.',
    icon: '👤',
    permissions: ['View', 'Create', 'Edit Own Data'],
    access: 'Standard Access',
  },
  {
    name: 'Viewer',
    description: 'View permitted information without making changes.',
    icon: '👁️',
    permissions: ['View'],
    access: 'Read Only',
  },
]

function RolesDisplay() {
  return (
    <div className="roles-display">
      <aside className="roles-sidebar">
        <h2>TenantOS</h2>
        <p>Organization Panel</p>

        <nav>
          <a href="/roles">Role Management</a>
          <a href="/permissions">Permissions & Features</a>
          <a href="/role-display" className="active">Roles Display</a>
        </nav>
      </aside>

      <main className="roles-main">
        <header className="roles-header">
          <div>
            <h1>Roles Display</h1>
            <p>View organization roles and their assigned permissions.</p>
          </div>
          <span className="roles-count">4 Roles</span>
        </header>

        <section className="roles-summary">
          <h2>Organization Roles</h2>
          <p>
            These roles define access levels and responsibilities
            within the organization.
          </p>
        </section>

        <section className="roles-grid">
          {roles.map((role) => (
            <article className="role-card" key={role.name}>
              <div className="role-card-top">
                <span className="role-icon">{role.icon}</span>
                <span className="role-access">{role.access}</span>
              </div>

              <h2>{role.name}</h2>
              <p className="role-description">{role.description}</p>

              <div className="role-permissions">
                <h3>Assigned Permissions</h3>
                <div className="permission-list">
                  {role.permissions.map((permission) => (
                    <span className="permission-chip" key={permission}>
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </section>

        <footer className="roles-footer">
          TenantOS – Role Display Dashboard | Frontend Preview
        </footer>
      </main>
    </div>
  )
}

export default RolesDisplay
