import { Routes, Route, useParams } from 'react-router-dom'
import './App.css'

// Detect tenant from browser hostname
function getTenantFromHostname() {
  const hostname = window.location.hostname.toLowerCase()

  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return null
  }

  if (hostname.endsWith('.localhost')) {
    return hostname.replace('.localhost', '').split('.')[0]
  }

  const parts = hostname.split('.')

  if (parts.length >= 3) {
    return parts[0]
  }

  return null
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

// Main home page
function Home() {
  const tenant = getTenantFromHostname()

  if (tenant) {
    return <TenantHome tenantId={tenant} />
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
      <Route
        path="/tenant/:tenantId"
        element={<TenantRoute />}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

// Read tenant ID from URL route
function TenantRoute() {
  const { tenantId } = useParams()
  return <TenantHome tenantId={tenantId} />
}

export default App