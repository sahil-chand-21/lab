'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import Modal from '@/components/Modal'

export default function AdminInventoryPage() {
  const { profile } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [students, setStudents] = useState([])
  const [labItems, setLabItems] = useState([])
  const [labs, setLabs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAssign, setShowAssign] = useState(false)
  const [newAssignment, setNewAssignment] = useState({ studentId: '', itemId: '', quantity: 1 })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [assignRes, studentsRes, itemsRes, labsRes] = await Promise.all([
      supabase.from('item_assignments').select('*').order('assigned_at', { ascending: false }),
      supabase.from('profiles').select('*').eq('role', 'student'),
      supabase.from('lab_items').select('*'),
      supabase.from('labs').select('*'),
    ])
    setAssignments(assignRes.data || [])
    setStudents(studentsRes.data || [])
    setLabItems(itemsRes.data || [])
    setLabs(labsRes.data || [])
    setLoading(false)
  }

  const getStudentName = (id) => students.find(s => s.id === id)?.full_name || 'Unknown'
  const getStudentRoll = (id) => students.find(s => s.id === id)?.roll_no || '-'
  const getItemName = (id) => labItems.find(i => i.id === id)?.item_name || 'Unknown'
  const getLabForItem = (itemId) => {
    const item = labItems.find(i => i.id === itemId)
    if (!item) return 'Unknown'
    return labs.find(l => l.id === item.lab_id)?.name || 'Unknown'
  }

  const handleAssign = async () => {
    const { error } = await supabase.from('item_assignments').insert({
      student_id: newAssignment.studentId,
      item_id: newAssignment.itemId,
      quantity: newAssignment.quantity,
      assigned_by: profile.id,
    })

    if (!error) {
      // Decrement available quantity
      const item = labItems.find(i => i.id === newAssignment.itemId)
      if (item) {
        await supabase.from('lab_items').update({
          available_quantity: Math.max(0, item.available_quantity - newAssignment.quantity),
        }).eq('id', newAssignment.itemId)
      }

      setShowAssign(false)
      setNewAssignment({ studentId: '', itemId: '', quantity: 1 })
      fetchData()
    }
  }

  const handleReturn = async (assignment) => {
    const { error } = await supabase
      .from('item_assignments')
      .update({ returned_at: new Date().toISOString() })
      .eq('id', assignment.id)

    if (!error) {
      // Increment available quantity
      const item = labItems.find(i => i.id === assignment.item_id)
      if (item) {
        await supabase.from('lab_items').update({
          available_quantity: item.available_quantity + assignment.quantity,
        }).eq('id', assignment.item_id)
      }
      fetchData()
    }
  }

  const activeAssignments = assignments.filter(a => !a.returned_at)
  const returnedAssignments = assignments.filter(a => a.returned_at)

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-muted">Loading inventory...</div></div>
  }

  return (
    <div className="max-w-7xl mx-auto fade-in">
      <div className="mb-8 pt-8 lg:pt-0 flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Item Assignments</h1>
          <p className="text-muted mt-1">Track lab equipment assigned to students</p>
        </div>
        <button
          onClick={() => setShowAssign(true)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-secondary text-white btn-scale"
        >
          + Assign Item
        </button>
      </div>

      {/* Active Assignments */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Active Assignments <span className="text-muted text-sm font-normal">({activeAssignments.length})</span>
        </h2>
        {activeAssignments.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <div className="text-4xl mb-3">📦</div>
            <p className="text-foreground font-medium">No active assignments</p>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Student</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Item</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Lab</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Qty</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Assigned</th>
                    <th className="text-right px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {activeAssignments.map((a) => (
                    <tr key={a.id} className="border-b border-border/50 table-row">
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-medium text-foreground">{getStudentName(a.student_id)}</p>
                          <p className="text-xs text-muted">{getStudentRoll(a.student_id)}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-foreground">{getItemName(a.item_id)}</td>
                      <td className="px-5 py-4 text-sm text-muted">{getLabForItem(a.item_id)}</td>
                      <td className="px-5 py-4 text-sm font-medium text-foreground">{a.quantity}</td>
                      <td className="px-5 py-4 text-sm text-muted">
                        {new Date(a.assigned_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => handleReturn(a)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-warning/10 text-warning hover:bg-warning/20 transition-colors"
                        >
                          Mark Returned
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Returned Assignments */}
      {returnedAssignments.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Return History <span className="text-muted text-sm font-normal">({returnedAssignments.length})</span>
          </h2>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Student</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Item</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Qty</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Assigned</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Returned</th>
                  </tr>
                </thead>
                <tbody>
                  {returnedAssignments.slice(0, 10).map((a) => (
                    <tr key={a.id} className="border-b border-border/50 table-row">
                      <td className="px-5 py-4 text-sm text-foreground">{getStudentName(a.student_id)}</td>
                      <td className="px-5 py-4 text-sm text-foreground">{getItemName(a.item_id)}</td>
                      <td className="px-5 py-4 text-sm text-foreground">{a.quantity}</td>
                      <td className="px-5 py-4 text-sm text-muted">
                        {new Date(a.assigned_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                      <td className="px-5 py-4 text-sm text-success">
                        {new Date(a.returned_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Assign Item Modal */}
      <Modal isOpen={showAssign} onClose={() => setShowAssign(false)} title="Assign Item to Student" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Select Student</label>
            <select
              value={newAssignment.studentId}
              onChange={(e) => setNewAssignment({ ...newAssignment, studentId: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm cursor-pointer"
            >
              <option value="">Choose student</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.full_name} ({s.roll_no})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Select Item</label>
            <select
              value={newAssignment.itemId}
              onChange={(e) => setNewAssignment({ ...newAssignment, itemId: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm cursor-pointer"
            >
              <option value="">Choose item</option>
              {labItems.filter(i => i.available_quantity > 0).map(i => (
                <option key={i.id} value={i.id}>
                  {i.item_name} — {getLabForItem(i.id)} (Avail: {i.available_quantity})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Quantity</label>
            <input
              type="number"
              min={1}
              value={newAssignment.quantity}
              onChange={(e) => setNewAssignment({ ...newAssignment, quantity: parseInt(e.target.value) || 1 })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
            />
          </div>
          <button
            onClick={handleAssign}
            disabled={!newAssignment.studentId || !newAssignment.itemId}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-secondary text-white btn-scale disabled:opacity-50"
          >
            Assign Item
          </button>
        </div>
      </Modal>
    </div>
  )
}
