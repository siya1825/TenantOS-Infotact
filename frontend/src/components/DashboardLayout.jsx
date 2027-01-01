import { NavLink, Outlet } from 'react-router-dom'
import './DashboardLayout.css'

function DashboardLayout() {
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="dashboard-brand-icon">T</div>
          <span>TenantOS</span>
        </div>

        <p className="dashboard-nav-label">WORKSPACE</p>

        <nav className="dashboard-nav">
          <NavLink to="/dashboard" end>
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink to="/roles">
            <span>♙</span> Role Management
          </NavLink>

          <NavLink to="/permissions">
            <span>⚙</span> Permissions & Features
          </NavLink>

          <NavLink to="/role-display">
            <span>◈</span> Roles Display
          </NavLink>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-avatar">A</div>
          <div>
            <strong>Admin User</strong>
            <small>Workspace Admin</small>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <span>TenantOS / Workspace</span>
          <div className="dashboard-topbar-profile">
            <span>Admin Panel</span>
            <div className="dashboard-avatar">A</div>
          </div>
        </header>

        <div className="dashboard-page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout