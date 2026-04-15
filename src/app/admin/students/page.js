'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchStudents() }, [])

  const fetchStudents = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('created_at', { ascending: false })
    setStudents(data || [])
    setLoading(false)
  }

  const filteredStudents = students.filter(s => {
    const q = search.toLowerCase()
    return (
      s.full_name?.toLowerCase().includes(q) ||
      s.roll_no?.toLowerCase().includes(q) ||
      s.branch?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q)
    )
  })

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-muted">Loading students...</div></div>
  }

  return (
    <div className="max-w-7xl mx-auto fade-in">
      <div className="mb-8 pt-8 lg:pt-0">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Students</h1>
        <p className="text-muted mt-1">{students.length} registered students</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="student-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, roll no, branch, or email..."
            className="w-full pl-11 pr-4 py-3 rounded-xl glass-card bg-transparent border-0 text-foreground placeholder:text-muted text-sm"
          />
        </div>
      </div>

      {/* Students Table */}
      {filteredStudents.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <div className="text-5xl mb-4">👥</div>
          <h2 className="text-lg font-semibold text-foreground mb-2">No students found</h2>
          <p className="text-muted text-sm">{search ? 'Try a different search term.' : 'No students have registered yet.'}</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">#</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Name</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Roll No</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Branch</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Email</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted uppercase tracking-wider">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student, index) => (
                  <tr key={student.id} className="border-b border-border/50 table-row">
                    <td className="px-5 py-4 text-sm text-muted">{index + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-xs font-bold text-primary">
                          {student.full_name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-foreground">{student.full_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-foreground font-mono">{student.roll_no}</td>
                    <td className="px-5 py-4 text-sm text-muted">{student.branch}</td>
                    <td className="px-5 py-4 text-sm text-muted">{student.email}</td>
                    <td className="px-5 py-4 text-sm text-muted">
                      {new Date(student.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
