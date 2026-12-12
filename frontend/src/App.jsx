import { Routes, Route, useParams } from 'react-router-dom'
import './App.css'

// Reserved subdomains
const RESERVED_SUBDOMAINS = ['www', 'app', 'api']

// Validate tenant ID
function validateTenantId(tenantId) {
  const isValidFormat =
    /^[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(tenantId)

  if (!isValidFormat) {
    return false
  }

  if (RESERVED_SUBDOMAINS.includes(tenantId)) {
    return false
  }

  return true
}

// Detect tenant from browser hostname
function getTenantFromHostname() {
  const hostname = window.location.hostname.toLowerCase()

  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return { status: 'local' }
  }

  let tenantId = null

  if (hostname.endsWith('.localhost')) {
    tenantId = hostname.replace('.localhost', '').split('.')[0]
  } else {
    const parts = hostname.split('.')

    if (parts.length >= 3) {
      tenantId = parts[0]
    }
  }

  if (!tenantId) {
    return { status: 'local' }
  }

  if (!validateTenantId(tenantId)) {
    return { status: 'invalid' }
  }

  return { status: 'valid', tenantId }
}

// Tenant workspace page
function TenantHome({ tenantId }) {
  return (
    <main className="page">
      <h1>Welcome to TenantOS</h1>
      <h2>Tenant: {tenantId}</h2>
      <p>Your organization workspace is ready.</p>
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
      <p>Open your organization's subdomain to access its workspace.</p>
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
      <Route path="/tenant/:tenantId" element={<TenantRoute />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

// Read and validate tenant ID from URL
function TenantRoute() {
  const { tenantId } = useParams()

  if (!validateTenantId(tenantId || '')) {
    return <InvalidTenant />
  }

  return <TenantHome tenantId={tenantId} />
}

export default App