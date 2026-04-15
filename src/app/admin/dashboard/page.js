'use client'

import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import StatCard from '@/components/StatCard'
import TicketCard from '@/components/TicketCard'

export default function AdminDashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({
    totalStudents: 0,
    pendingTickets: 0,
    totalTickets: 0,
    labCount: 0,
  })
  const [recentTickets, setRecentTickets] = useState([])
  const [labs, setLabs] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [ticketsRes, labsRes, studentsRes] = await Promise.all([
        supabase.from('tickets').select('*').order('created_at', { ascending: false }),
        supabase.from('labs').select('*'),
        supabase.from('profiles').select('*').eq('role', 'student'),
      ])

      const tickets = ticketsRes.data || []
      const labsData = labsRes.data || []
      const studentsData = studentsRes.data || []

      setLabs(labsData)
      setStudents(studentsData)
      setRecentTickets(tickets.slice(0, 6))

      setStats({
        totalStudents: studentsData.length,
        pendingTickets: tickets.filter(t => t.status === 'pending').length,
        totalTickets: tickets.length,
        labCount: labsData.length,
      })
    } catch (err) {
      console.error('Error fetching data:', err)
    } finally {
      setLoading(false)
    }
  }

  const getLabName = (labId) => labs.find(l => l.id === labId)?.name || 'Unknown'

  const handleTicketAction = async (ticketId, action) => {
    const status = action === 'approve' ? 'approved' : 'rejected'
    const { error } = await supabase
      .from('tickets')
      .update({ status, resolved_by: profile.id })
      .eq('id', ticketId)

    if (!error) fetchData()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted">Loading admin dashboard...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto fade-in">
      <div className="mb-8 pt-8 lg:pt-0">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          Admin Dashboard
        </h1>
        <p className="text-muted mt-1">
          Welcome, {profile?.full_name} • Employee ID: {profile?.employee_id}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Students" value={stats.totalStudents} icon="👥" color="primary" />
        <StatCard title="Pending Tickets" value={stats.pendingTickets} icon="⏳" color="warning" />
        <StatCard title="Total Tickets" value={stats.totalTickets} icon="🎫" color="purple" />
        <StatCard title="Active Labs" value={stats.labCount} icon="🖥️" color="success" />
      </div>

      {/* Labs Overview */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Lab Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {labs.map((lab) => {
            const usage = lab.total_systems > 0 
              ? ((lab.total_systems - lab.available_systems) / lab.total_systems) * 100 
              : 0
            return (
              <div key={lab.id} className="glass-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-foreground">{lab.name}</h3>
                  <span className={`badge ${usage > 80 ? 'badge-rejected' : usage > 50 ? 'badge-pending' : 'badge-approved'}`}>
                    {Math.round(usage)}% used
                  </span>
                </div>
                <div className="flex gap-4 text-sm">
                  <div>
                    <span className="text-muted">Total:</span>{' '}
                    <span className="text-foreground font-medium">{lab.total_systems}</span>
                  </div>
                  <div>
                    <span className="text-muted">Free:</span>{' '}
                    <span className="text-success font-medium">{lab.available_systems}</span>
                  </div>
                  <div>
                    <span className="text-muted">In Use:</span>{' '}
                    <span className="text-warning font-medium">{lab.total_systems - lab.available_systems}</span>
                  </div>
                </div>
                <div className="mt-3 w-full bg-background rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      usage > 80 ? 'bg-danger' : usage > 50 ? 'bg-warning' : 'bg-success'
                    }`}
                    style={{ width: `${usage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Tickets */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Tickets</h2>
          {stats.pendingTickets > 0 && (
            <span className="badge badge-pending">{stats.pendingTickets} pending</span>
          )}
        </div>
        {recentTickets.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <div className="text-4xl mb-3">✅</div>
            <p className="text-foreground font-medium">All clear!</p>
            <p className="text-muted text-sm mt-1">No tickets to review.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                labName={getLabName(ticket.lab_id)}
                isAdmin={true}
                onAction={handleTicketAction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
