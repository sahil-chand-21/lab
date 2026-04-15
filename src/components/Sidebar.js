'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { useState } from 'react'

const studentLinks = [
  { href: '/student/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/student/raise-ticket', label: 'Raise Ticket', icon: '🎫' },
  { href: '/student/my-tickets', label: 'My Tickets', icon: '📋' },
]

const adminLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/admin/tickets', label: 'Manage Tickets', icon: '🎫' },
  { href: '/admin/labs', label: 'Labs & Items', icon: '🖥️' },
  { href: '/admin/inventory', label: 'Assignments', icon: '📦' },
  { href: '/admin/students', label: 'Students', icon: '👥' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  const links = profile?.role === 'admin' ? adminLinks : studentLinks
  const roleLabel = profile?.role === 'admin' ? 'Admin Panel' : 'Student Portal'

  return (
    <>
      {/* Mobile overlay */}
      <div className="lg:hidden fixed top-0 left-0 z-40">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="m-4 p-2 rounded-lg bg-card text-foreground hover:bg-card-hover transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-30 h-screen sidebar-transition glass-card rounded-none border-r border-border
          ${collapsed ? 'w-0 -translate-x-full lg:w-20 lg:translate-x-0' : 'w-72'}
        `}
      >
        <div className={`flex flex-col h-full ${collapsed ? 'lg:items-center' : ''}`}>
          {/* Logo / Brand */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg shrink-0">
                S
              </div>
              {!collapsed && (
                <div className="slide-in-left">
                  <h1 className="font-bold text-lg text-foreground">SmartLab</h1>
                  <p className="text-xs text-muted">{roleLabel}</p>
                </div>
              )}
            </div>
          </div>

          {/* Toggle Button - Desktop */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex items-center justify-center p-2 mx-3 mt-3 rounded-lg hover:bg-card-hover transition-colors text-muted hover:text-foreground"
          >
            <svg className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>

          {/* Navigation Links */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {links.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                    ${isActive
                      ? 'bg-primary/15 text-primary border border-primary/20 glow'
                      : 'text-muted hover:text-foreground hover:bg-card-hover'
                    }
                    ${collapsed ? 'lg:justify-center lg:px-2' : ''}
                  `}
                  title={link.label}
                >
                  <span className="text-lg">{link.icon}</span>
                  {!collapsed && <span>{link.label}</span>}
                </Link>
              )
            })}
          </nav>

          {/* User Info + Logout */}
          <div className="p-4 border-t border-border">
            {!collapsed && profile && (
              <div className="mb-3 px-2">
                <p className="text-sm font-medium text-foreground truncate">{profile.full_name}</p>
                <p className="text-xs text-muted truncate">{profile.email}</p>
              </div>
            )}
            <button
              onClick={signOut}
              className={`flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-danger hover:bg-danger/10 transition-all
                ${collapsed ? 'lg:justify-center lg:px-2' : ''}
              `}
              title="Sign Out"
            >
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setCollapsed(true)}
        />
      )}
    </>
  )
}
