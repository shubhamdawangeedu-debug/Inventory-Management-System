import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import api from '../api/axios'
import './Auth.css'

export function BrandPanel() {
  return (
    <aside className="auth-brand-panel" aria-label="InvenTrack overview">
      <div className="auth-brand-header">
        <div className="brand-logo">
          <div className="brand-logo-icon">
            <Boxes size={22} strokeWidth={2.2} />
          </div>
          <div className="brand-logo-text">
            <span className="brand-name">InvenTrack</span>
            <span className="brand-tag">Inventory Suite</span>
          </div>
        </div>
      </div>

      <div className="auth-brand-content">
        <h1 className="auth-brand-title">
          Precision control over every SKU, warehouse, and order.
        </h1>
        <p className="auth-brand-description">
          Monitor stock levels in real time, prevent shortages before they
          happen, and streamline replenishment across your supply chain from one
          unified console.
        </p>

        <div className="auth-metrics">
          <div className="metric-card">
            <Boxes size={18} className="metric-icon" />
            <div className="metric-value">24.8K+</div>
            <div className="metric-label">SKUs Tracked</div>
          </div>
          <div className="metric-card">
            <TrendingUp size={18} className="metric-icon" />
            <div className="metric-value">99.6%</div>
            <div className="metric-label">Stock Accuracy</div>
          </div>
          <div className="metric-card">
            <BarChart3 size={18} className="metric-icon" />
            <div className="metric-value">Real-Time</div>
            <div className="metric-label">Sync Engine</div>
          </div>
        </div>
      </div>

      <div className="auth-brand-footer">
        <span className="footer-status">
          <span className="status-dot" />
          All warehouse nodes operational
        </span>
        <span>v1.0</span>
      </div>
    </aside>
  )
}

export function MobileBrandHeader() {
  return (
    <div className="auth-mobile-brand">
      <div className="brand-logo">
        <div className="brand-logo-icon">
          <Boxes size={22} strokeWidth={2.2} />
        </div>
        <div className="brand-logo-text">
          <span className="brand-name">InvenTrack</span>
          <span className="brand-tag">Inventory Suite</span>
        </div>
      </div>
    </div>
  )
}

function getLoginError(error) {
  if (error.response) {
    const { status, data } = error.response
    const serverMessage =
      typeof data === 'string'
        ? data.trim()
        : data?.message || data?.error || null

    switch (status) {
      case 400:
        return {
          title: 'Invalid request',
          message:
            serverMessage ||
            'Please check your username and password and try again.',
        }
      case 401:
        return {
          title: 'Authentication failed',
          message:
            serverMessage ||
            'Incorrect username or password. Please try again.',
        }
      case 403:
        return {
          title: 'Access denied',
          message:
            serverMessage ||
            'Request was forbidden. Your CSRF token may be missing or expired—please refresh and try again.',
        }
      case 404:
        return {
          title: 'Endpoint not found',
          message: 'The login endpoint (/auth/login) could not be reached.',
        }
      case 429:
        return {
          title: 'Too many attempts',
          message:
            serverMessage ||
            'Too many sign-in attempts. Please wait a moment and try again.',
        }
      default:
        if (status >= 500) {
          return {
            title: 'Server error',
            message:
              serverMessage ||
              'The server encountered an unexpected error. Please try again later.',
          }
        }
        return {
          title: `Sign-in failed (${status})`,
          message:
            serverMessage || 'An unexpected error occurred. Please try again.',
        }
    }
  }

  if (error.request) {
    return {
      title: 'Connection error',
      message:
        'Unable to reach the server. Please make sure the backend is running and CORS is enabled.',
    }
  }

  return {
    title: 'Unexpected error',
    message: error.message || 'Unable to sign in right now. Please try again.',
  }
}

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(() => location.state?.notice || null) // { type: 'success' | 'error', title: string, message: string }
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (status) {
      setStatus(null)
    }
  }

  const validate = () => {
    const nextErrors = {}
    if (!formData.username.trim()) {
      nextErrors.username = 'Username is required.'
    }
    if (!formData.password) {
      nextErrors.password = 'Password is required.'
    }
    return nextErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setStatus(null)

    try {
      const response = await api.post('/auth/login', {
        username: formData.username.trim(),
        password: formData.password,
      })

      if (response.status === 200) {
        const data = response.data
        const token = data?.jwt || data?.token || data?.accessToken
        const storage = rememberMe ? localStorage : sessionStorage

        if (token) {
          storage.setItem('jwt', token)
        }

        const successMessage =
          typeof data === 'string'
            ? data
            : data?.message || 'Login successful.'

        setStatus({
          type: 'success',
          title: 'Login Successful',
          message: successMessage,
        })

        navigate('/dashboard', { replace: true })
      } else {
        setStatus({
          type: 'error',
          title: `Unexpected response (${response.status})`,
          message: 'Could not complete sign-in. Please try again.',
        })
      }
    } catch (error) {
      const { title, message } = getLoginError(error)
      setStatus({
        type: 'error',
        title,
        message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <BrandPanel />

      <main className="auth-form-panel">
        <MobileBrandHeader />

        <section className="auth-card" aria-labelledby="login-heading">
          <header className="auth-card-header">
            <h2 id="login-heading" className="auth-card-title">
              Welcome back
            </h2>
            <p className="auth-card-subtitle">
              Sign in with your username and password to access your inventory
              dashboard.
            </p>
          </header>

          {status && (
            <div
              className={`auth-alert auth-alert--${status.type}`}
              role="alert"
            >
              {status.type === 'success' ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
              <div className="auth-alert-content">
                {status.title && (
                  <div className="auth-alert-title">{status.title}</div>
                )}
                <div className="auth-alert-message">{status.message}</div>
              </div>
              <button
                type="button"
                className="auth-alert-close"
                onClick={() => setStatus(null)}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-username" className="form-label">
                Username
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <User size={18} />
                </span>
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  className={`form-input ${errors.username ? 'form-input--error' : ''}`}
                />
              </div>
              {errors.username && (
                <span className="field-error">{errors.username}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Lock size={18} />
                </span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <span className="field-error">{errors.password}</span>
              )}
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">New to InvenTrack?</div>

          <p className="auth-switch">
            Don&apos;t have an account?
            <Link to="/register" className="auth-switch-link">
              Create an account
            </Link>
          </p>
        </section>

        <p className="auth-page-note">
          Protected enterprise access · InvenTrack Inventory Management System
        </p>
      </main>
    </div>
  )
}

export default Login
