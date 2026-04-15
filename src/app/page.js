'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user && profile) {
      router.push(profile.role === 'admin' ? '/admin/dashboard' : '/student/dashboard')
    }
  }, [user, profile, loading, router])

  return (
    <div className="min-h-screen animated-gradient flex flex-col">
      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg">
            S
          </div>
          <span className="text-xl font-bold text-foreground">SmartLab</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-white/5 transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-xl text-sm font-medium bg-primary text-white hover:bg-primary-hover transition-all btn-scale"
          >
            Register
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-6 lg:px-12">
        <div className="max-w-4xl mx-auto text-center">
          {/* Floating badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 fade-in">
            <span className="pulse-dot w-2 h-2 rounded-full bg-primary inline-block"></span>
            Smart Lab Management System
          </div>

          <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight mb-6 fade-in">
            <span className="text-foreground">Manage Your </span>
            <span className="gradient-text">College Labs</span>
            <br />
            <span className="text-foreground">Smarter</span>
          </h1>

          <p className="text-lg lg:text-xl text-muted max-w-2xl mx-auto mb-10 fade-in">
            Request lab seats, track equipment, and manage resources — all in one beautiful, 
            streamlined platform for students and administrators.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 fade-in">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-semibold bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 transition-all btn-scale glow"
            >
              Get Started as Student →
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-semibold glass-card text-foreground hover:bg-card-hover transition-all"
            >
              Admin Login
            </Link>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left">
            <div className="glass-card p-6 fade-in">
              <div className="text-3xl mb-3">🎫</div>
              <h3 className="text-foreground font-semibold mb-2">Ticket System</h3>
              <p className="text-muted text-sm">Raise tickets for seat allotment or technical help in IoT, CSE, and IT labs.</p>
            </div>
            <div className="glass-card p-6 fade-in">
              <div className="text-3xl mb-3">🖥️</div>
              <h3 className="text-foreground font-semibold mb-2">Lab Management</h3>
              <p className="text-muted text-sm">Track systems, printers, IoT devices, and all lab equipment in real-time.</p>
            </div>
            <div className="glass-card p-6 fade-in">
              <div className="text-3xl mb-3">👥</div>
              <h3 className="text-foreground font-semibold mb-2">Role-Based Access</h3>
              <p className="text-muted text-sm">Separate portals for students and admins with tailored features and views.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-6 text-sm text-muted border-t border-border">
        © 2026 SmartLab. Built for smarter campus management.
      </footer>
    </div>
  )
}
