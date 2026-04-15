'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function RaiseTicketPage() {
  const { profile } = useAuth()
  const router = useRouter()
  const [labs, setLabs] = useState([])
  const [formData, setFormData] = useState({
    type: 'seat_request',
    labId: '',
    subject: '',
    description: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetchLabs()
  }, [])

  const fetchLabs = async () => {
    const { data } = await supabase.from('labs').select('*')
    setLabs(data || [])
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { error: insertError } = await supabase.from('tickets').insert({
        student_id: profile.id,
        type: formData.type,
        lab_id: formData.labId,
        subject: formData.subject,
        description: formData.description,
        status: 'pending',
      })

      if (insertError) throw insertError

      setSuccess(true)
      setTimeout(() => router.push('/student/my-tickets'), 2000)
    } catch (err) {
      setError(err.message || 'Failed to create ticket')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center h-[60vh] fade-in">
        <div className="glass-card p-10 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-xl font-bold text-foreground mb-2">Ticket Raised Successfully!</h2>
          <p className="text-muted text-sm">Your request has been sent to the admin. Redirecting to your tickets...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto fade-in">
      <div className="mb-8 pt-8 lg:pt-0">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Raise a Ticket</h1>
        <p className="text-muted mt-1">Request a lab seat or report a system issue</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm">
            {error}
          </div>
        )}

        {/* Ticket Type */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-3">Ticket Type</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'seat_request' })}
              className={`p-4 rounded-xl border text-left transition-all ${
                formData.type === 'seat_request'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-background text-muted hover:border-primary/30'
              }`}
            >
              <div className="text-2xl mb-2">💺</div>
              <div className="text-sm font-semibold">Seat Request</div>
              <div className="text-xs mt-1 opacity-70">Request a system in a lab</div>
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'help_request' })}
              className={`p-4 rounded-xl border text-left transition-all ${
                formData.type === 'help_request'
                  ? 'border-warning bg-warning/10 text-warning'
                  : 'border-border bg-background text-muted hover:border-warning/30'
              }`}
            >
              <div className="text-2xl mb-2">🆘</div>
              <div className="text-sm font-semibold">Help Request</div>
              <div className="text-xs mt-1 opacity-70">Report a system issue</div>
            </button>
          </div>
        </div>

        {/* Lab Selection */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Select Lab</label>
          <div className="grid grid-cols-3 gap-3">
            {labs.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => setFormData({ ...formData, labId: lab.id })}
                className={`p-4 rounded-xl border text-center transition-all ${
                  formData.labId === lab.id
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-background hover:border-primary/30'
                }`}
              >
                <div className="text-2xl mb-2">
                  {lab.name.includes('IoT') ? '🌐' : lab.name.includes('CSE') ? '💻' : '🖥️'}
                </div>
                <div className="text-xs font-medium text-foreground">{lab.name}</div>
                <div className="text-[10px] text-muted mt-1">
                  {lab.available_systems}/{lab.total_systems} free
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Subject</label>
          <input
            id="ticket-subject"
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder={formData.type === 'seat_request' ? 'Need a system for project work' : 'System not booting properly'}
            required
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted text-sm transition-all"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Description (Optional)</label>
          <textarea
            id="ticket-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Provide additional details..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted text-sm transition-all resize-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !formData.labId}
          className="w-full py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-secondary text-white transition-all btn-scale disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Submitting...
            </span>
          ) : (
            'Submit Ticket'
          )}
        </button>
      </form>
    </div>
  )
}
