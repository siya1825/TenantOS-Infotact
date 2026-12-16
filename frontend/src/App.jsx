import { useState} from 'react'
import './App.css'

function App() {
  const [showPassword, setShowPassword]= useState(false)
  const [error, setError] = useState("")
  const handleSubmit = (e) => {
  e.preventDefault()
  setError("")

  const email = e.target.email.value
  const password = e.target.password.value

  if (!email || !password) {
    setError("Please fill all fields")
    return
  }

  if (!email.includes("@")) {
    setError("Please enter a valid email")
    return
  }
  if (password.length < 6) {
  setError("Password must be at least 6 characters")
  return
}

  setError("Login successful!")
}
  return (
    <div className="login-container">
      <div className="login-box">
      <h1>TenantOS</h1>
      <h2>Welcome Back</h2>
      <p>ABC Company Login</p>

      <form onSubmit={handleSubmit}>
         <label>Email Address</label>
          <input
         type="email"
         name="email"
         placeholder="Enter your email"
         required
         />
          
          <label>Password</label>
          <div className="password-wrapper">
      <input type={showPassword ? "text" :"password" }
      name="password"
      placeholder="Enter your password" required/>
  
    <button type="button"
    className="toggle-password"
    onClick={() => setShowPassword(!showPassword)}>
      {showPassword ? "Hide" : "Show"}
      </button>
    </div>
    <div className="login-options">
    <label>
    <input type="checkbox" />
    Remember Me
    </label>
    <a href="#forgot">Forgot Password?</a>
    </div>
    <button type="submit" className="login-button">
      login
    </button>
    {error && <p>{error}</p>}
    </form>
    </div>
    </div>
  )
}
export default App