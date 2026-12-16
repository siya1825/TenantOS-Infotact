
import { Routes, Route } from 'react-router-dom'
import './App.css'

// Reserved subdomains (same as backend)
const RESERVED_SUBDOMAINS = [
  'www',
  'admin',
  'api',
  'mail',
  'ftp',
  'support',
  'dashboard'
]

// Validate tenant ID
function validateTenantId(tenantId) {
  if (typeof tenantId !== 'string') {
    return false
  }

  // Allow only 2–50 lowercase letters, numbers and hyphens.
  // Hyphens cannot appear at the beginning or end.
  const tenantPattern = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])$/

  if (!tenantPattern.test(tenantId)) {
    return false
  }

  if (RESERVED_SUBDOMAINS.includes(tenantId)) {
    return false
  }

  return true
}

// Detect tenant from browser hostname
function getTenantFromHostname() {
  const host = window.location.host.toLowerCase()
  const hostname = host.split(':')[0]

  // Main local development page
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === 'tenantos.com'
  ) {
    return { status: 'local' }
  }

  let tenantId = null

  // Local development: companya.localhost
  if (hostname.endsWith('.localhost')) {
    tenantId = hostname.slice(0, -'.localhost'.length)

    // Reject nested subdomains
    if (tenantId.includes('.')) {
      return { status: 'invalid' }
    }
  }

  // Production: companya.tenantos.com
  else if (hostname.endsWith('.tenantos.com')) {
    tenantId = hostname.slice(0, -'.tenantos.com'.length)

    // Reject nested subdomains
    if (tenantId.includes('.')) {
      return { status: 'invalid' }
    }
  }

  // Reject unknown domains
  else {
    return { status: 'invalid' }
  }

  if (!validateTenantId(tenantId)) {
    return { status: 'invalid' }
  }

  return {
    status: 'valid',
    tenantId
  }
}

// Tenant page
function TenantHome({ tenantId }) {
  return (
    <main className="page">
      <h1>Welcome to TenantOS</h1>
      <h2>Tenant: {tenantId}</h2>
      <p>Your organization has been identified successfully.</p>
      <p>Tenant login interface will be displayed here.</p>
    </main>
  )
}

// Invalid tenant page
function InvalidTenant() {
  return (
    <main className="page">
      <h1>Invalid Tenant</h1>
      <p>The tenant ID is invalid or not allowed.</p>
      <p>Please check your organization subdomain.</p>
    </main>
  )
}

// Main home page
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

// Handle unknown routes
function NotFound() {
  return (
    <main className="page">
      <h1>Page Not Found</h1>
      <p>The requested page does not exist.</p>
    </main>
  )
}

// Main application
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
