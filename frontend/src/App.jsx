
import { Routes, Route } from 'react-router-dom'
import Login from './Login.jsx'
import './App.css'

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

  const tenantPattern = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/

  if (!tenantPattern.test(tenantId)) return false
  if (RESERVED_SUBDOMAINS.includes(tenantId)) return false

  return true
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

function Home() {
  const tenant = getTenantFromHostname()

  if (tenant.status === 'valid') {
    return <Login tenantName={tenant.tenantId} />
  }

  if (tenant.status === 'invalid') {
    return (
      <main className="page">
        <h1>Invalid Tenant</h1>
        <p>The tenant ID is invalid or not allowed.</p>
        <p>Please check your organization subdomain.</p>
      </main>
    )
  }

  return <Login tenantName="Your Organization" />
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
