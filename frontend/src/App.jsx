import { useState} from 'react'
import './App.css'

function App() {
  const [showPassword, setShowPassword]= useState(false)
  return (
    <div className="login-container">
      <div className="login-box">
      <h1>TenantOS</h1>
      <h2>Welcome Back</h2>
      <p>ABC Company Login</p>

      <form>
         <label>Email Address</label>
          <input type="email" placeholder="Enter your email required"/>
          
          <label>Password</label>
          <div className="password-wrapper">
      <input type={showPassword ? "text" :"password" }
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
    </form>
    </div>
    </div>
  )
}
export default App