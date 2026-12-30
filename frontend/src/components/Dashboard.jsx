import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileBarChart2,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Truck,
  UserCheck,
  Users,
  Warehouse,
  X,
} from 'lucide-react'
import api from '../api/axios'
import './Dashboard.css'

/* ---------- Role Normalization & Navigation Config ---------- */
const ROLE_META = {
  ADMIN: {
    label: 'Admin',
    tone: 'admin',
    description:
      'Full control over inventory, warehouse operations, users, and system configuration.',
  },
  MANAGER: {
    label: 'Manager',
    tone: 'manager',
    description:
      'Manage stock levels, suppliers, purchase orders, and operational reporting.',
  },
  USER: {
    label: 'User',
    tone: 'user',
    description:
      'Browse inventory availability, submit stock requests, and track your orders.',
  },
}

const NAV_BY_ROLE = {
  ADMIN: [
    {
      group: 'Overview',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
      ],
    },
    {
      group: 'Inventory',
      items: [
        { id: 'products', label: 'Products & SKUs', icon: Package },
        { id: 'categories', label: 'Categories', icon: Tags },
        { id: 'warehouses', label: 'Warehouses', icon: Warehouse },
        { id: 'movements', label: 'Stock Movements', icon: Activity },
      ],
    },
    {
      group: 'Operations',
      items: [
        { id: 'suppliers', label: 'Suppliers', icon: Truck },
        { id: 'purchase-orders', label: 'Purchase Orders', icon: ClipboardList },
        { id: 'sales-orders', label: 'Sales Orders', icon: ShoppingCart },
      ],
    },
    {
      group: 'Administration',
      items: [
        { id: 'users', label: 'User Management', icon: Users },
        { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
        { id: 'audit-logs', label: 'Audit Logs', icon: FileBarChart2 },
        { id: 'settings', label: 'System Settings', icon: Settings },
      ],
    },
  ],
  MANAGER: [
    {
      group: 'Overview',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'reports', label: 'Performance Reports', icon: BarChart3 },
      ],
    },
    {
      group: 'Inventory',
      items: [
        { id: 'products', label: 'Products & SKUs', icon: Package },
        { id: 'categories', label: 'Categories', icon: Tags },
        { id: 'warehouses', label: 'Warehouses', icon: Warehouse },
        {
          id: 'low-stock',
          label: 'Low Stock Alerts',
          icon: AlertTriangle,
          badge: '12',
          badgeTone: 'warn',
        },
      ],
    },
    {
      group: 'Operations',
      items: [
        { id: 'suppliers', label: 'Suppliers', icon: Truck },
        { id: 'purchase-orders', label: 'Purchase Orders', icon: ClipboardList },
        { id: 'sales-orders', label: 'Sales Orders', icon: ShoppingCart },
      ],
    },
  ],
  USER: [
    {
      group: 'Workspace',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'browse', label: 'Browse Inventory', icon: Package },
        { id: 'requests', label: 'My Requests', icon: ClipboardList },
      ],
    },
    {
      group: 'Orders',
      items: [
        { id: 'orders', label: 'Order History', icon: ShoppingCart },
        { id: 'shipments', label: 'Track Shipments', icon: Truck },
      ],
    },
    {
      group: 'Support',
      items: [
        { id: 'help', label: 'Help & Guidelines', icon: HelpCircle },
        { id: 'settings', label: 'Account Settings', icon: Settings },
      ],
    },
  ],
}

const KPI_CARDS = [
  {
    label: 'Total SKUs',
    value: '24,812',
    trend: '+4.2%',
    icon: Package,
    tone: '',
  },
  {
    label: 'Active Warehouses',
    value: '6',
    trend: 'Online',
    icon: Warehouse,
    tone: 'teal',
  },
  {
    label: 'Low Stock Items',
    value: '12',
    trend: 'Review',
    warn: true,
    icon: AlertTriangle,
    tone: 'amber',
  },
  {
    label: 'Open Orders',
    value: '184',
    trend: '+11%',
    icon: ShoppingCart,
    tone: 'indigo',
  },
]

function resolveRole(authorities = []) {
  const normalized = authorities.map((item) => String(item).toUpperCase())
  if (normalized.includes('ROLE_ADMIN') || normalized.includes('ADMIN')) {
    return 'ADMIN'
  }
  if (normalized.includes('ROLE_MANAGER') || normalized.includes('MANAGER')) {
    return 'MANAGER'
  }
  return 'USER'
}

function getInitials(username = '') {
  const clean = username.trim()
  if (!clean) return 'U'
  const parts = clean.split(/[\s._-]+/).filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return clean.slice(0, 2).toUpperCase()
}

function clearAllCookies() {
  const cookies = document.cookie ? document.cookie.split(';') : []
  const hostname = window.location.hostname
  const paths = ['/', window.location.pathname]

  for (const cookie of cookies) {
    const eqPos = cookie.indexOf('=')
    const name = (eqPos > -1 ? cookie.slice(0, eqPos) : cookie).trim()
    if (!name) continue

    for (const path of paths) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=${path}`
      if (hostname) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=${path}; domain=${hostname}`
      }
    }
  }
}

function Dashboard() {
  const navigate = useNavigate()
  const dropdownRef = useRef(null)

  const [profile, setProfile] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [profileError, setProfileError] = useState(null)
  const [profileReloadKey, setProfileReloadKey] = useState(0)

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [activeNavId, setActiveNavId] = useState('overview')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    let cancelled = false

    const loadProfile = async () => {
      try {
        const token =
          localStorage.getItem('jwt') || sessionStorage.getItem('jwt')
        const response = await api.get('/auth/me', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })

        if (cancelled) return

        setProfile({
          username: response.data?.username || 'User',
          authorities: Array.isArray(response.data?.authorities)
            ? response.data.authorities
            : [],
        })
        setProfileError(null)
      } catch (error) {
        if (cancelled) return

        if (error.response?.status === 401) {
          localStorage.removeItem('jwt')
          sessionStorage.removeItem('jwt')
          navigate('/login', {
            replace: true,
            state: {
              notice: {
                type: 'error',
                title: 'Session expired',
                message: 'Please sign in again to access the dashboard.',
              },
            },
          })
          return
        }
        setProfileError(
          error.response?.data?.message ||
            'Unable to load user profile from /auth/me. Please verify the backend is running.',
        )
      } finally {
        if (!cancelled) {
          setLoadingProfile(false)
        }
      }
    }

    loadProfile()

    return () => {
      cancelled = true
    }
  }, [navigate, profileReloadKey])

  const handleRetryProfile = useCallback(() => {
    setLoadingProfile(true)
    setProfileError(null)
    setProfileReloadKey((prev) => prev + 1)
  }, [])

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const roleKey = useMemo(
    () => resolveRole(profile?.authorities),
    [profile?.authorities],
  )
  const roleMeta = ROLE_META[roleKey]
  const navGroups = NAV_BY_ROLE[roleKey]

  const activeItem = useMemo(() => {
    for (const group of navGroups) {
      const found = group.items.find((item) => item.id === activeNavId)
      if (found) return found
    }
    return navGroups[0].items[0]
  }, [navGroups, activeNavId])

  const ActiveIcon = activeItem.icon

  const handleSelectNav = (id) => {
    setActiveNavId(id)
    setMobileMenuOpen(false)
  }

  const handleLogout = async () => {
    if (isLoggingOut) return
    setIsLoggingOut(true)

    let notice = {
      type: 'success',
      title: 'Signed out',
      message: 'You have been securely signed out of InvenTrack.',
    }

    try {
      const token =
        localStorage.getItem('jwt') || sessionStorage.getItem('jwt')
      await api.post(
        '/auth/logout',
        {},
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      )
    } catch (error) {
      notice = {
        type: 'error',
        title: 'Signed out locally',
        message:
          error.response?.data?.message ||
          'Local session and cookies were cleared, but server logout confirmation failed. Please close your browser if using a shared device.',
      }
    } finally {
      clearAllCookies()
      localStorage.removeItem('jwt')
      sessionStorage.removeItem('jwt')
      setProfileMenuOpen(false)
      setMobileMenuOpen(false)
      setIsLoggingOut(false)
      navigate('/login', { replace: true, state: { notice } })
    }
  }

  return (
    <div className="dash-shell">
      {/* Ambient floating light orbs for glassmorphism */}
      <div className="dash-orb dash-orb--one" aria-hidden="true" />
      <div className="dash-orb dash-orb--two" aria-hidden="true" />

      {/* Mobile backdrop */}
      <div
        className={`dash-backdrop ${mobileMenuOpen ? 'dash-backdrop--visible' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* ---------- Slide Sidebar Navbar ---------- */}
      <aside
        className={`dash-sidebar glass-surface ${
          sidebarCollapsed ? 'dash-sidebar--collapsed' : ''
        } ${mobileMenuOpen ? 'dash-sidebar--mobile-open' : ''}`}
        aria-label="Primary navigation"
      >
        <button
          type="button"
          className="dash-collapse-btn"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <ChevronRight size={14} />
          ) : (
            <ChevronLeft size={14} />
          )}
        </button>

        <div className="dash-sidebar-header">
          <div className="dash-brand">
            <div className="dash-brand-icon">
              <Boxes size={20} strokeWidth={2.2} />
            </div>
            <div className="dash-brand-text">
              <span className="dash-brand-name">InvenTrack</span>
              <span className="dash-brand-tag">Inventory Suite</span>
            </div>
          </div>
          <button
            type="button"
            className="dash-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="dash-nav">
          {navGroups.map((group) => (
            <div key={group.group} className="dash-nav-group">
              <div className="dash-nav-group-label">{group.group}</div>
              <ul className="dash-nav-list">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive = activeItem.id === item.id
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`dash-nav-item ${
                          isActive ? 'dash-nav-item--active' : ''
                        }`}
                        onClick={() => handleSelectNav(item.id)}
                        title={sidebarCollapsed ? item.label : undefined}
                      >
                        <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                        <span className="dash-nav-label">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`dash-nav-badge ${
                              item.badgeTone === 'warn'
                                ? 'dash-nav-badge--warn'
                                : ''
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="dash-sidebar-footer">
          <div className="dash-role-chip">
            <UserCheck size={16} className={`role-tone--${roleMeta.tone}`} />
            <span className="dash-role-chip-text">
              Signed in as <strong>{roleMeta.label}</strong>
            </span>
          </div>
          <button
            type="button"
            className="dash-logout-btn"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={sidebarCollapsed ? 'Sign Out' : undefined}
          >
            <LogOut size={18} />
            <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* ---------- Main Column ---------- */}
      <div className="dash-main">
        {/* Responsive Floating Top Navbar */}
        <header className="dash-topbar glass-surface">
          <div className="dash-topbar-left">
            <button
              type="button"
              className="dash-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div className="dash-breadcrumb">
              <div className="dash-page-title">{activeItem.label}</div>
              <div className="dash-page-subtitle">
                InvenTrack · {roleMeta.label} Console
              </div>
            </div>
          </div>

          <div className="dash-topbar-right">
            <div className="dash-search">
              <Search size={16} className="dash-search-icon" />
              <input
                type="search"
                className="dash-search-input"
                placeholder="Search SKUs, orders..."
                aria-label="Search inventory"
              />
            </div>

            <button
              type="button"
              className="dash-icon-btn"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="dash-notif-dot" aria-hidden="true" />
            </button>

            {/* User Profile (fetched from GET /auth/me) */}
            <div className="dash-profile-wrap" ref={dropdownRef}>
              <button
                type="button"
                className="dash-profile-btn"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                {loadingProfile ? (
                  <>
                    <span
                      className="dash-skeleton"
                      style={{ width: 34, height: 34, borderRadius: 10 }}
                    />
                    <div className="dash-profile-meta" style={{ gap: 4 }}>
                      <span
                        className="dash-skeleton"
                        style={{ width: 68, height: 12 }}
                      />
                      <span
                        className="dash-skeleton"
                        style={{ width: 44, height: 9 }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dash-avatar">
                      {getInitials(profile?.username)}
                    </div>
                    <div className="dash-profile-meta">
                      <span className="dash-profile-name">
                        {profile?.username || 'Guest'}
                      </span>
                      <span
                        className={`dash-profile-role role-tone--${roleMeta.tone}`}
                      >
                        {roleMeta.label}
                      </span>
                    </div>
                    <ChevronDown
                      size={15}
                      className={`dash-chevron ${
                        profileMenuOpen ? 'dash-chevron--open' : ''
                      }`}
                    />
                  </>
                )}
              </button>

              {profileMenuOpen && !loadingProfile && (
                <div className="dash-dropdown" role="menu">
                  <div className="dash-dropdown-header">
                    <div className="dash-avatar">
                      {getInitials(profile?.username)}
                    </div>
                    <div>
                      <div className="dash-dropdown-name">
                        {profile?.username || 'Guest'}
                      </div>
                      <span
                        className={`dash-role-pill dash-role-pill--${roleMeta.tone}`}
                      >
                        {roleMeta.label}
                      </span>
                    </div>
                  </div>

                  {profile?.authorities?.length > 0 && (
                    <div className="dash-dropdown-section">
                      <div className="dash-dropdown-label">Authorities</div>
                      <div className="dash-auth-chips">
                        {profile.authorities.map((auth) => (
                          <span key={auth} className="dash-auth-chip">
                            {auth}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    className="dash-dropdown-action"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    role="menuitem"
                  >
                    <LogOut size={16} />
                    {isLoggingOut ? 'Signing out...' : 'Sign Out'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="dash-content">
          {profileError && (
            <div className="dash-alert" role="alert">
              <div className="dash-alert-left">
                <AlertCircle size={18} />
                <span>{profileError}</span>
              </div>
              <div className="dash-alert-actions">
                <button
                  type="button"
                  className="dash-btn-ghost"
                  onClick={handleRetryProfile}
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Welcome Hero */}
          <section className="dash-hero glass-surface">
            <div>
              <div className="dash-hero-badge-row">
                <span
                  className={`dash-role-pill dash-role-pill--${roleMeta.tone}`}
                >
                  {roleMeta.label} Access
                </span>
                <span className="dash-status-pill">
                  <span className="dash-status-dot" />
                  Live Inventory Sync
                </span>
              </div>
              <h1 className="dash-hero-title">
                Welcome back, {profile?.username || 'User'}
              </h1>
              <p className="dash-hero-desc">{roleMeta.description}</p>
            </div>
          </section>

          {/* Floating Glass KPI Cards */}
          <section className="dash-kpi-grid" aria-label="Inventory summary">
            {KPI_CARDS.map((card) => {
              const Icon = card.icon
              return (
                <article key={card.label} className="dash-kpi-card glass-surface">
                  <div className="dash-kpi-top">
                    <div
                      className={`dash-kpi-icon ${
                        card.tone ? `dash-kpi-icon--${card.tone}` : ''
                      }`}
                    >
                      <Icon size={19} />
                    </div>
                    <span
                      className={`dash-kpi-trend ${
                        card.warn ? 'dash-kpi-trend--warn' : ''
                      }`}
                    >
                      {card.trend}
                    </span>
                  </div>
                  <div>
                    <div className="dash-kpi-value">{card.value}</div>
                    <div className="dash-kpi-label">{card.label}</div>
                  </div>
                </article>
              )
            })}
          </section>

          {/* Active Section Workspace */}
          <section className="dash-panel glass-surface">
            <div className="dash-panel-icon">
              <ActiveIcon size={24} />
            </div>
            <h2 className="dash-panel-title">{activeItem.label}</h2>
            <p className="dash-panel-desc">
              This workspace module is ready for your{' '}
              <strong>{roleMeta.label.toLowerCase()}</strong> workflows and
              Spring Boot API endpoints.
            </p>
          </section>
        </main>
      </div>
    </div>
  )
}

export default Dashboard
