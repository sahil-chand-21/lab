'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import Modal from '@/components/Modal'

export default function AdminTicketsPage() {
  const { profile } = useAuth()
  const [tickets, setTickets] = useState([])
  const [labs, setLabs] = useState([])
  const [students, setStudents] = useState([])
  const [filter, setFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [labFilter, setLabFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [actionForm, setActionForm] = useState({ seat: '', notes: '' })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [ticketsRes, labsRes, studentsRes] = await Promise.all([
      supabase.from('tickets').select('*').order('created_at', { ascending: false }),
      supabase.from('labs').select('*'),
      supabase.from('profiles').select('*').eq('role', 'student'),
    ])
    setTickets(ticketsRes.data || [])
    setLabs(labsRes.data || [])
    setStudents(studentsRes.data || [])
    setLoading(false)
  }

  const getLabName = (id) => labs.find(l => l.id === id)?.name || 'Unknown'
  const getStudentName = (id) => students.find(s => s.id === id)?.full_name || 'Unknown'
  const getStudentRoll = (id) => students.find(s => s.id === id)?.roll_no || '-'

  const filteredTickets = tickets.filter(t => {
    const statusMatch = filter === 'all' || t.status === filter
    const typeMatch = typeFilter === 'all' || t.type === typeFilter
    const labMatch = labFilter === 'all' || t.lab_id === labFilter
    return statusMatch && typeMatch && labMatch
  })

  const handleAction = async (status) => {
    if (!selectedTicket) return

    const updates = {
      status,
      resolved_by: profile.id,
      admin_notes: actionForm.notes || null,
    }

    if (status === 'approved' && actionForm.seat) {
      updates.assigned_seat = actionForm.seat
    }

    const { error } = await supabase
      .from('tickets')
      .update(updates)
      .eq('id', selectedTicket.id)

    if (!error) {
      setSelectedTicket(null)
      setActionForm({ seat: '', notes: '' })
      fetchData()
    }
  }

  const statusConfig = {
    pending: { class: 'badge-pending', label: 'Pending' },
    approved: { class: 'badge-approved', label: 'Approved' },
    rejected: { class: 'badge-rejected', label: 'Rejected' },
    resolved: { class: 'badge-resolved', label: 'Resolved' },
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-muted">Loading tickets...</div></div>
  }

  return (
    <div className="max-w-7xl mx-auto fade-in">
      <div className="mb-8 pt-8 lg:pt-0">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Manage Tickets</h1>
        <p className="text-muted mt-1">{tickets.length} total tickets</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex gap-1 p-1 rounded-xl glass-card">
          {['all', 'pending', 'approved', 'rejected', 'resolved'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                filter === s ? 'bg-primary text-white' : 'text-muted hover:text-foreground'
              }`}>{s}</button>
          ))}
        </div>
        <div className="flex gap-1 p-1 rounded-xl glass-card">
          {[{ value: 'all', label: 'All Types' }, { value: 'seat_request', label: '💺 Seat' }, { value: 'help_request', label: '🆘 Help' }].map(t => (
            <button key={t.value} onClick={() => setTypeFilter(t.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                typeFilter === t.value ? 'bg-secondary text-white' : 'text-muted hover:text-foreground'
              }`}>{t.label}</button>
          ))}
        </div>
        <select
          value={labFilter}
          onChange={(e) => setLabFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl text-xs font-medium glass-card bg-transparent text-foreground border-0 cursor-pointer"
        >
          <option value="all">All Labs</option>
          {labs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      {/* Tickets Table */}
      {filteredTickets.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h2 className="text-lg font-semibold text-foreground mb-2">No tickets found</h2>
          <p className="text-muted text-sm">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Student</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Type</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Lab</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Subject</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Date</th>
                  <th className="text-right px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="border-b border-border/50 table-row">
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">{getStudentName(ticket.student_id)}</p>
                        <p className="text-xs text-muted">{getStudentRoll(ticket.student_id)}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm">
                        {ticket.type === 'seat_request' ? '💺 Seat' : '🆘 Help'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-foreground">{getLabName(ticket.lab_id)}</td>
                    <td className="px-5 py-4 text-sm text-foreground max-w-[200px] truncate">{ticket.subject}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${statusConfig[ticket.status]?.class}`}>
                        {statusConfig[ticket.status]?.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted">
                      {new Date(ticket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => { setSelectedTicket(ticket); setActionForm({ seat: ticket.assigned_seat || '', notes: ticket.admin_notes || '' }) }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        {ticket.status === 'pending' ? 'Review' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      <Modal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        title="Ticket Details"
        size="lg"
      >
        {selectedTicket && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted mb-1">Student</p>
                <p className="text-sm font-medium text-foreground">{getStudentName(selectedTicket.student_id)}</p>
                <p className="text-xs text-muted">{getStudentRoll(selectedTicket.student_id)}</p>
              </div>
              <div>
                <p className="text-xs text-muted mb-1">Lab</p>
                <p className="text-sm font-medium text-foreground">{getLabName(selectedTicket.lab_id)}</p>
              </div>
              <div>
                <p className="text-xs text-muted mb-1">Type</p>
                <p className="text-sm text-foreground">
                  {selectedTicket.type === 'seat_request' ? '💺 Seat Request' : '🆘 Help Request'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted mb-1">Status</p>
                <span className={`badge ${statusConfig[selectedTicket.status]?.class}`}>
                  {statusConfig[selectedTicket.status]?.label}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted mb-1">Subject</p>
              <p className="text-sm font-medium text-foreground">{selectedTicket.subject}</p>
            </div>

            {selectedTicket.description && (
              <div>
                <p className="text-xs text-muted mb-1">Description</p>
                <p className="text-sm text-foreground">{selectedTicket.description}</p>
              </div>
            )}

            {selectedTicket.status === 'pending' && (
              <>
                <hr className="border-border" />

                {selectedTicket.type === 'seat_request' && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Assign Seat Number</label>
                    <input
                      type="text"
                      value={actionForm.seat}
                      onChange={(e) => setActionForm({ ...actionForm, seat: e.target.value })}
                      placeholder="e.g. A-15"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Admin Notes</label>
                  <textarea
                    value={actionForm.notes}
                    onChange={(e) => setActionForm({ ...actionForm, notes: e.target.value })}
                    placeholder="Add notes for the student..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted text-sm resize-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleAction('approved')}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold bg-success/15 text-success hover:bg-success/25 transition-colors"
                  >
                    ✓ Approve Ticket
                  </button>
                  <button
                    onClick={() => handleAction('rejected')}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold bg-danger/15 text-danger hover:bg-danger/25 transition-colors"
                  >
                    ✕ Reject Ticket
                  </button>
                  <button
                    onClick={() => handleAction('resolved')}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold bg-primary/15 text-primary hover:bg-primary/25 transition-colors"
                  >
                    ✔ Resolve
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
