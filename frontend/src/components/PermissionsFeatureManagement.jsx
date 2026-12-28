
import { useState } from 'react'
import './PermissionsFeatureManagement.css'

const permissionData = [
  { id: 1, name: 'View', description: 'View organization records', enabled: true },
  { id: 2, name: 'Create', description: 'Create new records', enabled: true },
  { id: 3, name: 'Edit', description: 'Edit existing records', enabled: false },
  { id: 4, name: 'Delete', description: 'Delete records', enabled: false }
]

const featureData = [
  { id: 1, name: 'Advanced Analytics', description: 'Access detailed reports', enabled: true },
  { id: 2, name: 'Email Notifications', description: 'Receive email alerts', enabled: true },
  { id: 3, name: 'Third Party Integrations', description: 'Connect external applications', enabled: false },
  { id: 4, name: 'Audit Logs', description: 'Track workspace activities', enabled: false }
]

function PermissionsFeatureManagement() {
  const [permissions, setPermissions] = useState(permissionData)
  const [features, setFeatures] = useState(featureData)

  const togglePermission = (id) => {
    setPermissions(items =>
      items.map(item =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    )
  }

  const toggleFeature = (id) => {
    setFeatures(items =>
      items.map(item =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    )
  }

  const activePermissions = permissions.filter(item => item.enabled).length
  const activeFeatures = features.filter(item => item.enabled).length

  return (
    <div className="pf-dashboard">
      <aside className="pf-sidebar">
        <h2>TenantOS</h2>
        <p>Admin Workspace</p>
        <nav>
          <a href="/roles">Role Management</a>
          <a href="/permissions" className="active">Permissions & Features</a>
        </nav>
        <div className="pf-admin">Administrator</div>
      </aside>

      <main className="pf-main">
        <header className="pf-header">
          <div>
            <p>Dashboard / Settings</p>
            <h1>Permissions & Feature Management</h1>
            <span>Manage role permissions and workspace features.</span>
          </div>
          <span className="pf-admin-tag">Admin Panel</span>
        </header>

        <section className="pf-stats">
          <article>
            <span>Total Permissions</span>
            <strong>{permissions.length}</strong>
          </article>
          <article>
            <span>Active Permissions</span>
            <strong>{activePermissions}</strong>
          </article>
          <article>
            <span>Total Features</span>
            <strong>{features.length}</strong>
          </article>
          <article>
            <span>Enabled Features</span>
            <strong>{activeFeatures}</strong>
          </article>
        </section>

        <section className="pf-section">
          <div className="pf-section-heading">
            <div>
              <h2>Permission Toggles</h2>
              <p>Control the actions available to a role.</p>
            </div>
            <span>{activePermissions}/{permissions.length} Enabled</span>
          </div>

          {permissions.map(permission => (
            <div className="pf-item" key={permission.id}>
              <div>
                <h3>{permission.name}</h3>
                <p>{permission.description}</p>
              </div>
              <div className="pf-control">
                <span className={permission.enabled ? 'pf-on' : 'pf-off'}>
                  {permission.enabled ? 'Enabled' : 'Disabled'}
                </span>
                <button
                  type="button"
                  className={`pf-toggle ${permission.enabled ? 'checked' : ''}`}
                  onClick={() => togglePermission(permission.id)}
                  aria-label={`Toggle ${permission.name}`}
                  aria-pressed={permission.enabled}
                >
                  <span />
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className="pf-section">
          <div className="pf-section-heading">
            <div>
              <h2>Feature Flags</h2>
              <p>Enable or disable individual workspace features.</p>
            </div>
            <span>{activeFeatures}/{features.length} Active</span>
          </div>

          {features.map(feature => (
            <div className="pf-item" key={feature.id}>
              <div>
                <h3>{feature.name}</h3>
                <p>{feature.description}</p>
              </div>
              <div className="pf-control">
                <span className={feature.enabled ? 'pf-on' : 'pf-off'}>
                  {feature.enabled ? 'Active' : 'Inactive'}
                </span>
                <button
                  type="button"
                  className={`pf-toggle ${feature.enabled ? 'checked' : ''}`}
                  onClick={() => toggleFeature(feature.id)}
                  aria-label={`Toggle ${feature.name}`}
                  aria-pressed={feature.enabled}
                >
                  <span />
                </button>
              </div>
            </div>
          ))}
        </section>

        <footer className="pf-footer">
          TenantOS · Permissions & Feature Management · Frontend Preview
        </footer>
      </main>
    </div>
  )
}

export default PermissionsFeatureManagement
