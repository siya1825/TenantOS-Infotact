
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from './context/ThemeContext'
import Projects from './Projects'

function Dashboard() {
  const navigate = useNavigate()
  const { tenant, theme } = useTheme()

  const [activeTab, setActiveTab] = useState('overview')

  const storedUser =
    localStorage.getItem('tenantos_user') ||
    sessionStorage.getItem('tenantos_user')

  const user = storedUser ? JSON.parse(storedUser) : null

  const handleLogout = () => {
    localStorage.removeItem('tenantos_token')
    localStorage.removeItem('tenantos_user')
    sessionStorage.removeItem('tenantos_token')
    sessionStorage.removeItem('tenantos_user')
    navigate('/')
  }

  const companyName =
    theme.companyName || tenant?.organizationName || 'TenantOS'

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">T</div>
          <h2>TenantOS</h2>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span>▦</span> Overview
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'projects' ? 'active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            <span>▣</span> Projects
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            <span>♙</span> My Account
          </button>
        </nav>

        <div className="sidebar-bottom">
          <p>Logged in as</p>
          <strong>{user?.name || 'User'}</strong>
          <span>{user?.role || 'Member'}</span>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="topbar-label">Organization Workspace</p>
            <h2>{companyName}</h2>
          </div>

          <button className="dashboard-logout" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <section className="dashboard-content">

          {activeTab === 'overview' && (
            <>
              <div className="welcome-section">
                <p className="welcome-label">YOUR WORKSPACE</p>
                <h1>Welcome back, {user?.name || 'User'}!</h1>
                <p>Here's your organization workspace at a glance.</p>
              </div>

              <div className="overview-heading">
                <h2>Workspace Overview</h2>
                <p>Your account information</p>
              </div>

              <div className="dashboard-cards">
                <article className="overview-card">
                  <div className="card-icon blue">♙</div>
                  <p>USER NAME</p>
                  <h3>{user?.name || 'User'}</h3>
                </article>

                <article className="overview-card">
                  <div className="card-icon purple">✉</div>
                  <p>EMAIL ADDRESS</p>
                  <h3 className="email-value">
                    {user?.email || 'Not available'}
                  </h3>
                </article>

                <article className="overview-card">
                  <div className="card-icon green">♧</div>
                  <p>YOUR ROLE</p>
                  <h3>{user?.role || 'Not available'}</h3>
                </article>
              </div>
            </>
          )}

          {activeTab === 'projects' && <Projects />}

          {activeTab === 'account' && (
            <section className="account-section">
              <h2>My Account</h2>
              <p>View your personal account information.</p>

              <div className="account-details">
                <div>
                  <span>Full Name</span>
                  <strong>{user?.name || 'Not available'}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{user?.email || 'Not available'}</strong>
                </div>

                <div>
                  <span>Organization</span>
                  <strong>{companyName}</strong>
                </div>

                <div>
                  <span>Access Role</span>
                  <strong>{user?.role || 'Not available'}</strong>
                </div>
              </div>
            </section>
          )}

        </section>
      </main>
    </div>
  )
}

export default Dashboard
