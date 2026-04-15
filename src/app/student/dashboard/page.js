'use client'

import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import StatCard from '@/components/StatCard'
import TicketCard from '@/components/TicketCard'

export default function StudentDashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 })
  const [recentTickets, setRecentTickets] = useState([])
  const [labs, setLabs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile) fetchData()
  }, [profile])

  const fetchData = async () => {
    try {
      // Fetch tickets and labs
      const [ticketsRes, labsRes] = await Promise.all([
        supabase
          .from('tickets')
          .select('*')
          .eq('student_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase.from('labs').select('*'),
      ])

      const tickets = ticketsRes.data || []
      const labsData = labsRes.data || []
      setLabs(labsData)

      setStats({
        total: tickets.length,
        pending: tickets.filter(t => t.status === 'pending').length,
        approved: tickets.filter(t => t.status === 'approved').length,
        rejected: tickets.filter(t => t.status === 'rejected').length,
      })

      setRecentTickets(tickets.slice(0, 5))
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  const getLabName = (labId) => {
    return labs.find(l => l.id === labId)?.name || 'Unknown'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto fade-in">
      {/* Header */}
      <div className="mb-8 pt-8 lg:pt-0">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          Welcome back, <span className="gradient-text">{profile?.full_name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-muted mt-1">
          {profile?.roll_no} • {profile?.branch}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Tickets" value={stats.total} icon="🎫" color="primary" />
        <StatCard title="Pending" value={stats.pending} icon="⏳" color="warning" />
        <StatCard title="Approved" value={stats.approved} icon="✅" color="success" />
        <StatCard title="Rejected" value={stats.rejected} icon="❌" color="danger" />
      </div>

      {/* Labs Overview */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Lab Availability</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {labs.map((lab) => (
            <div key={lab.id} className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-foreground">{lab.name}</h3>
                <span className="text-2xl">
                  {lab.name.includes('IoT') ? '🌐' : lab.name.includes('CSE') ? '💻' : '🖥️'}
                </span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-success">{lab.available_systems}</span>
                <span className="text-sm text-muted mb-0.5">/ {lab.total_systems} available</span>
              </div>
              <div className="mt-3 w-full bg-background rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-primary to-success transition-all"
                  style={{ width: `${(lab.available_systems / lab.total_systems) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Tickets */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Tickets</h2>
        {recentTickets.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <div className="text-4xl mb-3">🎫</div>
            <p className="text-foreground font-medium">No tickets yet</p>
            <p className="text-muted text-sm mt-1">Raise your first ticket to request a lab seat or report an issue.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                labName={getLabName(ticket.lab_id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
