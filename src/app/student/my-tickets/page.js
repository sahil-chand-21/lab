'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import TicketCard from '@/components/TicketCard'

export default function MyTicketsPage() {
  const { profile } = useAuth()
  const [tickets, setTickets] = useState([])
  const [labs, setLabs] = useState([])
  const [filter, setFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (profile) fetchData()
  }, [profile])

  const fetchData = async () => {
    const [ticketsRes, labsRes] = await Promise.all([
      supabase
        .from('tickets')
        .select('*')
        .eq('student_id', profile.id)
        .order('created_at', { ascending: false }),
      supabase.from('labs').select('*'),
    ])

    setTickets(ticketsRes.data || [])
    setLabs(labsRes.data || [])
    setLoading(false)
  }

  const getLabName = (labId) => labs.find(l => l.id === labId)?.name || 'Unknown'

  const filteredTickets = tickets.filter(t => {
    const statusMatch = filter === 'all' || t.status === filter
    const typeMatch = typeFilter === 'all' || t.type === typeFilter
    return statusMatch && typeMatch
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted">Loading tickets...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto fade-in">
      <div className="mb-8 pt-8 lg:pt-0">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">My Tickets</h1>
        <p className="text-muted mt-1">{tickets.length} total tickets</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Status Filter */}
        <div className="flex gap-1 p-1 rounded-xl glass-card">
          {['all', 'pending', 'approved', 'rejected', 'resolved'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                filter === s ? 'bg-primary text-white' : 'text-muted hover:text-foreground'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Type Filter */}
        <div className="flex gap-1 p-1 rounded-xl glass-card">
          {[
            { value: 'all', label: 'All Types' },
            { value: 'seat_request', label: '💺 Seat' },
            { value: 'help_request', label: '🆘 Help' },
          ].map((t) => (
            <button
              key={t.value}
              onClick={() => setTypeFilter(t.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                typeFilter === t.value ? 'bg-secondary text-white' : 'text-muted hover:text-foreground'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets Grid */}
      {filteredTickets.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h2 className="text-lg font-semibold text-foreground mb-2">No tickets found</h2>
          <p className="text-muted text-sm">
            {filter !== 'all' || typeFilter !== 'all'
              ? 'Try adjusting your filters.'
              : 'You haven\'t raised any tickets yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              labName={getLabName(ticket.lab_id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
