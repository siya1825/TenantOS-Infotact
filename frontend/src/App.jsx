import { Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import './App.css'
import { useTheme } from './context/ThemeContext'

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

  const tenantPattern = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])$/

  return tenantPattern.test(tenantId) &&
    !RESERVED_SUBDOMAINS.includes(tenantId)
}

function getTenantFromHostname() {
  const hostname = window.location.host.toLowerCase().split(':')[0]

  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === 'tenantos.com'
  ) {
    return { status: 'local' }
  }

  let tenantId = null

  if (hostname.endsWith('.localhost')) {
    tenantId = hostname.slice(0, -'.localhost'.length)
  } else if (hostname.endsWith('.tenantos.com')) {
    tenantId = hostname.slice(0, -'.tenantos.com'.length)
  } else {
    return { status: 'invalid' }
  }

  if (tenantId.includes('.') || !validateTenantId(tenantId)) {
    return { status: 'invalid' }
  }

  return { status: 'valid', tenantId }
}

function TenantHome({ tenantId }) {
  const { theme, tenant, loading, error } = useTheme()
  const [logoFailed, setLogoFailed] = useState(false)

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

  const companyName = theme.companyName || tenantId
  const logo = theme.logo

  return (
    <main className="page">
      <div className="organization-branding">
        {logo && !logoFailed ? (
          <img
            className="organization-logo"
            src={logo}
            alt={`${companyName} logo`}
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <div className="organization-logo-fallback">
            {companyName.charAt(0).toUpperCase()}
          </div>
        )}

        <h1>Welcome to {companyName}</h1>
      </div>

      <h2>Tenant: {tenant?.tenantId || tenantId}</h2>

      <p>Your organization has been identified successfully.</p>

      <p>Organization: {companyName}</p>

      <p>Database: {tenant?.databaseName || 'Not available'}</p>
    </main>
  )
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
      <p>Open your organization's subdomain to access its workspace.</p>
    </main>
  )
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
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App