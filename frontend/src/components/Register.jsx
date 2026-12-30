import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  User,
  X,
} from 'lucide-react'
import api from '../api/axios'
import { BrandPanel, MobileBrandHeader } from './Login'
import './Auth.css'

function getRegisterError(error) {
  if (error.response) {
    const { status, data } = error.response
    const serverMessage =
      typeof data === 'string'
        ? data.trim()
        : data?.message || data?.error || null

    switch (status) {
      case 400:
        return {
          title: 'Invalid registration details',
          message:
            serverMessage ||
            'Please check your username and password and try again.',
        }
      case 403:
        return {
          title: 'CSRF validation failed',
          message:
            serverMessage ||
            'Request was forbidden. The XSRF-TOKEN cookie or X-XSRF-TOKEN header may be missing or expired—please refresh and try again.',
        }
      case 404:
        return {
          title: 'Endpoint not found',
          message:
            'The registration endpoint (/auth/register) could not be reached.',
        }
      case 409:
        return {
          title: 'Username already exists',
          message:
            serverMessage ||
            'That username is already taken. Please choose a different username.',
        }
      case 429:
        return {
          title: 'Too many attempts',
          message:
            serverMessage ||
            'Too many registration attempts. Please wait a moment and try again.',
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
          title: `Registration failed (${status})`,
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
    message:
      error.message || 'Unable to create account right now. Please try again.',
  }
}

function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null) // { type: 'success' | 'error', title: string, message: string }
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
    const username = formData.username.trim()
    if (!username) {
      nextErrors.username = 'Username is required.'
    } else if (username.length < 3) {
      nextErrors.username = 'Username must be at least 3 characters.'
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required.'
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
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
      const username = formData.username.trim()
      const response = await api.post('/auth/register', {
        username,
        password: formData.password,
      })

      if (response.status === 201) {
        const data = response.data
        const successMessage =
          typeof data === 'string' && data.trim()
            ? data.trim()
            : data?.message ||
              `Account "${username}" has been created. Please sign in to continue.`

        setFormData({ username: '', password: '' })
        navigate('/login', {
          replace: true,
          state: {
            notice: {
              type: 'success',
              title: 'User Created',
              message: successMessage,
            },
          },
        })
      } else {
        setStatus({
          type: 'error',
          title: `Unexpected response (${response.status})`,
          message: 'Could not complete registration. Please try again.',
        })
      }
    } catch (error) {
      const { title, message } = getRegisterError(error)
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

        <section className="auth-card" aria-labelledby="register-heading">
          <header className="auth-card-header">
            <h2 id="register-heading" className="auth-card-title">
              Create your account
            </h2>
            <p className="auth-card-subtitle">
              Choose a username and password to get started with InvenTrack.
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
              <label htmlFor="register-username" className="form-label">
                Username
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <User size={18} />
                </span>
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleChange}
                  className={`form-input ${errors.username ? 'form-input--error' : ''}`}
                />
              </div>
              {errors.username ? (
                <span className="field-error">{errors.username}</span>
              ) : (
                <span className="field-hint">At least 3 characters.</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Lock size={18} />
                </span>
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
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
              {errors.password ? (
                <span className="field-error">{errors.password}</span>
              ) : (
                <span className="field-hint">Minimum 6 characters.</span>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">Already registered?</div>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login" className="auth-switch-link">
              Sign in instead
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

export default Register
