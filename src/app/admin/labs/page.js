'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Modal from '@/components/Modal'

export default function AdminLabsPage() {
  const [labs, setLabs] = useState([])
  const [labItems, setLabItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editLab, setEditLab] = useState(null)
  const [editLabForm, setEditLabForm] = useState({ total: 0, available: 0 })
  const [showAddItem, setShowAddItem] = useState(null)
  const [newItem, setNewItem] = useState({ name: '', total: 0, available: 0 })
  const [editItem, setEditItem] = useState(null)
  const [editItemForm, setEditItemForm] = useState({ name: '', total: 0, available: 0 })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [labsRes, itemsRes] = await Promise.all([
      supabase.from('labs').select('*'),
      supabase.from('lab_items').select('*'),
    ])
    setLabs(labsRes.data || [])
    setLabItems(itemsRes.data || [])
    setLoading(false)
  }

  const getItemsForLab = (labId) => labItems.filter(i => i.lab_id === labId)

  const handleUpdateLab = async () => {
    if (!editLab) return
    const { error } = await supabase
      .from('labs')
      .update({ total_systems: editLabForm.total, available_systems: editLabForm.available })
      .eq('id', editLab.id)
    if (!error) { setEditLab(null); fetchData() }
  }

  const handleAddItem = async (labId) => {
    const { error } = await supabase.from('lab_items').insert({
      lab_id: labId,
      item_name: newItem.name,
      total_quantity: newItem.total,
      available_quantity: newItem.available,
    })
    if (!error) {
      setShowAddItem(null)
      setNewItem({ name: '', total: 0, available: 0 })
      fetchData()
    }
  }

  const handleUpdateItem = async () => {
    if (!editItem) return
    const { error } = await supabase
      .from('lab_items')
      .update({
        item_name: editItemForm.name,
        total_quantity: editItemForm.total,
        available_quantity: editItemForm.available,
      })
      .eq('id', editItem.id)
    if (!error) { setEditItem(null); fetchData() }
  }

  const handleDeleteItem = async (itemId) => {
    if (!confirm('Are you sure you want to delete this item?')) return
    const { error } = await supabase.from('lab_items').delete().eq('id', itemId)
    if (!error) fetchData()
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-muted">Loading labs...</div></div>
  }

  return (
    <div className="max-w-7xl mx-auto fade-in">
      <div className="mb-8 pt-8 lg:pt-0">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Labs & Equipment</h1>
        <p className="text-muted mt-1">Manage lab systems and inventory items</p>
      </div>

      {/* Labs */}
      <div className="space-y-6">
        {labs.map((lab) => {
          const items = getItemsForLab(lab.id)
          return (
            <div key={lab.id} className="glass-card overflow-hidden">
              {/* Lab Header */}
              <div className="p-6 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-2xl">
                    {lab.name.includes('IoT') ? '🌐' : lab.name.includes('CSE') ? '💻' : '🖥️'}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">{lab.name}</h2>
                    <p className="text-sm text-muted">
                      {lab.available_systems} / {lab.total_systems} systems available
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => { setEditLab(lab); setEditLabForm({ total: lab.total_systems, available: lab.available_systems }) }}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                >
                  Edit Systems
                </button>
              </div>

              {/* Lab Items */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-foreground">Equipment & Items</h3>
                  <button
                    onClick={() => setShowAddItem(lab.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-success/10 text-success hover:bg-success/20 transition-colors"
                  >
                    + Add Item
                  </button>
                </div>

                {items.length === 0 ? (
                  <p className="text-sm text-muted text-center py-4">No items added yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {items.map((item) => (
                      <div key={item.id} className="bg-background/50 rounded-xl p-4 border border-border/50">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-semibold text-foreground">{item.item_name}</h4>
                          <div className="flex gap-1">
                            <button
                              onClick={() => { setEditItem(item); setEditItemForm({ name: item.item_name, total: item.total_quantity, available: item.available_quantity }) }}
                              className="p-1 rounded-lg hover:bg-card-hover text-muted hover:text-foreground transition-colors text-xs"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="p-1 rounded-lg hover:bg-danger/10 text-muted hover:text-danger transition-colors text-xs"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                        <div className="flex gap-3 text-xs text-muted">
                          <span>Total: <strong className="text-foreground">{item.total_quantity}</strong></span>
                          <span>Available: <strong className="text-success">{item.available_quantity}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Edit Lab Modal */}
      <Modal isOpen={!!editLab} onClose={() => setEditLab(null)} title={`Edit ${editLab?.name}`} size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Total Systems</label>
            <input
              type="number"
              value={editLabForm.total}
              onChange={(e) => setEditLabForm({ ...editLabForm, total: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Available Systems</label>
            <input
              type="number"
              value={editLabForm.available}
              onChange={(e) => setEditLabForm({ ...editLabForm, available: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
            />
          </div>
          <button onClick={handleUpdateLab} className="w-full py-3 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary-hover transition-all btn-scale">
            Save Changes
          </button>
        </div>
      </Modal>

      {/* Add Item Modal */}
      <Modal isOpen={!!showAddItem} onClose={() => setShowAddItem(null)} title="Add New Item" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Item Name</label>
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              placeholder="e.g. Arduino Uno"
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Total Quantity</label>
              <input
                type="number"
                value={newItem.total}
                onChange={(e) => setNewItem({ ...newItem, total: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Available</label>
              <input
                type="number"
                value={newItem.available}
                onChange={(e) => setNewItem({ ...newItem, available: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
              />
            </div>
          </div>
          <button
            onClick={() => handleAddItem(showAddItem)}
            disabled={!newItem.name}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-success text-white hover:bg-success/90 transition-all btn-scale disabled:opacity-50"
          >
            Add Item
          </button>
        </div>
      </Modal>

      {/* Edit Item Modal */}
      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Item" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Item Name</label>
            <input
              type="text"
              value={editItemForm.name}
              onChange={(e) => setEditItemForm({ ...editItemForm, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Total Quantity</label>
              <input
                type="number"
                value={editItemForm.total}
                onChange={(e) => setEditItemForm({ ...editItemForm, total: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Available</label>
              <input
                type="number"
                value={editItemForm.available}
                onChange={(e) => setEditItemForm({ ...editItemForm, available: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-sm"
              />
            </div>
          </div>
          <button onClick={handleUpdateItem} className="w-full py-3 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary-hover transition-all btn-scale">
            Save Changes
          </button>
        </div>
      </Modal>
    </div>
  )
}
