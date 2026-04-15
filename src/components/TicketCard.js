export default function TicketCard({ ticket, labName, onAction, isAdmin = false }) {
  const statusConfig = {
    pending: { class: 'badge-pending', label: 'Pending' },
    approved: { class: 'badge-approved', label: 'Approved' },
    rejected: { class: 'badge-rejected', label: 'Rejected' },
    resolved: { class: 'badge-resolved', label: 'Resolved' },
  }

  const typeConfig = {
    seat_request: { label: 'Seat Request', icon: '💺', color: 'text-blue-400' },
    help_request: { label: 'Help Request', icon: '🆘', color: 'text-amber-400' },
  }

  const status = statusConfig[ticket.status] || statusConfig.pending
  const type = typeConfig[ticket.type] || typeConfig.seat_request

  return (
    <div className="glass-card p-5 fade-in">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{type.icon}</span>
          <span className={`text-sm font-semibold ${type.color}`}>{type.label}</span>
        </div>
        <span className={`badge ${status.class}`}>{status.label}</span>
      </div>
      
      <h3 className="text-foreground font-semibold text-base mb-1">{ticket.subject}</h3>
      
      {ticket.description && (
        <p className="text-muted text-sm mb-3 line-clamp-2">{ticket.description}</p>
      )}

      <div className="flex flex-wrap gap-3 text-xs text-muted mb-3">
        <span className="flex items-center gap-1">
          🖥️ {labName || 'Unknown Lab'}
        </span>
        <span className="flex items-center gap-1">
          📅 {new Date(ticket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        {ticket.assigned_seat && (
          <span className="flex items-center gap-1 text-success">
            💺 Seat: {ticket.assigned_seat}
          </span>
        )}
      </div>

      {ticket.admin_notes && (
        <div className="bg-primary/5 border border-primary/10 rounded-lg p-3 mb-3">
          <p className="text-xs text-muted mb-1">Admin Notes:</p>
          <p className="text-sm text-foreground">{ticket.admin_notes}</p>
        </div>
      )}

      {isAdmin && ticket.status === 'pending' && onAction && (
        <div className="flex gap-2 pt-2 border-t border-border">
          <button
            onClick={() => onAction(ticket.id, 'approve')}
            className="flex-1 py-2 px-3 rounded-lg bg-success/15 text-success text-sm font-medium hover:bg-success/25 transition-colors"
          >
            ✓ Approve
          </button>
          <button
            onClick={() => onAction(ticket.id, 'reject')}
            className="flex-1 py-2 px-3 rounded-lg bg-danger/15 text-danger text-sm font-medium hover:bg-danger/25 transition-colors"
          >
            ✕ Reject
          </button>
        </div>
      )}
    </div>
  )
}
