
import { Routes, Route } from 'react-router-dom'
import './App.css'
import { useTheme } from './context/ThemeContext'
import Login from './Login.jsx'
import Signup from './Signup.jsx'
import Dashboard from './Dashboard.jsx'

const RESERVED_SUBDOMAINS = [
  'www',
  'admin',
  'api',
  'mail',
  'ftp',
  'support',
  'dashboard',
]

function validateTenantId(tenantId) {
  if (typeof tenantId !== 'string') return false

  const tenantPattern = /^[a-z0-9][a-z0-9-]{0,48}[a-z0-9]$/

  return (
    tenantPattern.test(tenantId) &&
    !RESERVED_SUBDOMAINS.includes(tenantId)
  )
}

function getTenantFromHostname() {
  const hostname = window.location.hostname.toLowerCase()

  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === 'tenantos.com'
  ) {
    return { status: 'local' }
  }

  let tenantId

  if (hostname.endsWith('.localhost')) {
    tenantId = hostname.slice(0, -'.localhost'.length)
  } else if (hostname.endsWith('.tenantos.com')) {
    tenantId = hostname.slice(0, -'.tenantos.com'.length)
  } else {
    return { status: 'invalid' }
  }

  if (
    tenantId.includes('.') ||
    !validateTenantId(tenantId)
  ) {
    return { status: 'invalid' }
  }

  return {
    status: 'valid',
    tenantId,
  }
}

function TenantHome({ tenantId }) {
  const { theme, tenant, loading, error } = useTheme()

  if (loading) {
    return (
      <main className="page" aria-live="polite">
        <h1>Loading Organization...</h1>
        <p>Please wait while we fetch your organization details.</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="page" role="alert">
        <h1>Unable to Load Organization</h1>
        <p>{error}</p>
        <p>Tenant: {tenantId}</p>
      </main>
    )
  }

  if (!tenant) {
    return (
      <main className="page" aria-live="polite">
        <h1>Loading Organization...</h1>
      </main>
    )
  }

  return (
    <Login
      tenantName={
        theme.companyName ||
        tenant.organizationName ||
        tenantId
      }
    />
  )
}

function TenantSignup({ tenantId }) {
  const { theme, tenant, loading, error } = useTheme()

  if (loading) {
    return (
      <main className="page">
        <h1>Loading Organization...</h1>
      </main>
    )
  }

  if (error || !tenant) {
    return (
      <main className="page">
        <h1>Unable to Load Organization</h1>
        <p>{error || 'Tenant not found.'}</p>
      </main>
    )
  }

  return (
    <Signup
      tenantName={
        theme.companyName ||
        tenant.organizationName ||
        tenantId
      }
    />
  )
}

function TenantDashboard() {
  const { theme, tenant, loading, error } = useTheme()

  if (loading) {
    return (
      <main className="page">
        <h1>Loading Dashboard...</h1>
      </main>
    )
  }

  if (error || !tenant) {
    return (
      <main className="page">
        <h1>Unable to Load Organization</h1>
        <p>{error || 'Tenant not found.'}</p>
      </main>
    )
  }

  const token =
    localStorage.getItem('tenantos_token') ||
    sessionStorage.getItem('tenantos_token')

  const tenantName =
    theme.companyName || tenant.organizationName || 'TenantOS'

  if (!token) {
    return <Login tenantName={tenantName} />
  }

  return <Dashboard />
}

function InvalidTenant() {
  return (
    <main className="page" role="alert">
      <h1>Invalid Tenant</h1>
      <p>The tenant ID is invalid or not allowed.</p>
      <p>Please check your organization subdomain.</p>
    </main>
  )
}

function Home() {
  const tenant = getTenantFromHostname()

  if (tenant.status === 'valid') {
    return <TenantHome tenantId={tenant.tenantId} />
  }

  if (tenant.status === 'invalid') {
    return <InvalidTenant />
  }

  return (
    <main className="page">
      <h1>TenantOS</h1>
      <p>Multi-Tenant B2B SaaS Platform</p>
      <p>
        Open your organization's subdomain to access its workspace.
      </p>
    </main>
  )
}

function SignupRoute() {
  const tenant = getTenantFromHostname()

  if (tenant.status === 'valid') {
    return <TenantSignup tenantId={tenant.tenantId} />
  }

  if (tenant.status === 'invalid') {
    return <InvalidTenant />
  }

  return <Home />
}

function NotFound() {
  return (
    <main className="page">
      <h1>Page Not Found</h1>
      <p>The requested page does not exist.</p>
    </main>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signup" element={<SignupRoute />} />
      <Route path="/dashboard" element={<TenantDashboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
