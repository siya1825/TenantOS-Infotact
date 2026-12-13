import { Routes, Route, useParams } from 'react-router-dom'
import './App.css'

// Keep these rules the same as the backend middleware.
const RESERVED_SUBDOMAINS = [
  'www',
  'admin',
  'api',
  'mail',
  'ftp',
  'support',
  'dashboard',
]

// Validate tenant ID using the backend's current rules.
function validateTenantId(tenantId) {
  if (!tenantId) {
    return false
  }

  if (tenantId.length < 2 || tenantId.length > 50) {
    return false
  }

  const tenantPattern = /^[a-z0-9-]+$/

  if (!tenantPattern.test(tenantId)) {
    return false
  }

  if (RESERVED_SUBDOMAINS.includes(tenantId)) {
    return false
  }

  return true
}

// Detect tenant from the browser hostname.
function getTenantFromHostname() {
  const hostname = window.location.hostname.toLowerCase()

  // Normal local development without a tenant.
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return { status: 'local' }
  }

  let tenantId = null

  // Allow one tenant subdomain during local development.
  if (hostname.endsWith('.localhost')) {
    const subdomain = hostname.slice(0, -'.localhost'.length)

    // Do not allow multiple subdomain levels.
    if (subdomain.includes('.')) {
      return { status: 'invalid' }
    }

    tenantId = subdomain
  } else {
    // Production domain must be tenant.tenantos.com.
    const domainSuffix = '.tenantos.com'

    if (!hostname.endsWith(domainSuffix)) {
      return { status: 'invalid' }
    }

    const subdomain = hostname.slice(0, -domainSuffix.length)

    // Exactly one tenant subdomain is allowed.
    if (subdomain.includes('.')) {
      return { status: 'invalid' }
    }

    tenantId = subdomain
  }

  // Apply the same tenant validation rules as the backend.
  if (!validateTenantId(tenantId)) {
    return { status: 'invalid' }
  }

  return {
    status: 'valid',
    tenantId,
  }
}

// Display the workspace for a valid tenant.
function TenantHome({ tenantId }) {
  return (
    <main className="page">
      <h1>Welcome to TenantOS</h1>
      <h2>Tenant: {tenantId}</h2>
      <p>Your organization workspace is ready.</p>
    </main>
  )
}

// Display an error for an invalid tenant.
function InvalidTenant() {
  return (
    <main className="page">
      <h1>Invalid Tenant</h1>
      <p>The tenant ID is invalid or not allowed.</p>
      <p>Please check your organization subdomain.</p>
    </main>
  )
}

// Display the main page or tenant workspace.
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

// Display a page for unknown routes.
function NotFound() {
  return (
    <main className="page">
      <h1>Page Not Found</h1>
      <p>The requested page does not exist.</p>
    </main>
  )
}

// Handle tenant routes.
function TenantRoute() {
  const { tenantId } = useParams()

  const normalizedTenantId = (tenantId || '').toLowerCase()

  if (!validateTenantId(normalizedTenantId)) {
    return <InvalidTenant />
  }

  return <TenantHome tenantId={normalizedTenantId} />
}

// Main application with React Router.
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tenant/:tenantId" element={<TenantRoute />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App