'use client'

import Sidebar from '@/components/Sidebar'
import ProtectedRoute from '@/components/ProtectedRoute'

export default function StudentLayout({ children }) {
  return (
    <ProtectedRoute requiredRole="student">
      <div className="flex min-h-screen bg-background">
        <Sidebar />
        <main className="flex-1 lg:ml-72 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  )
}
