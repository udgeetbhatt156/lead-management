'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import LeadForm from '@/components/LeadsForm'
import LeadsTable from '@/components/LeadsTable'
import { Lead } from '@/types/lead'
import { User } from '@/types/auth'
import { readStoredUser, getToken, clearAuth } from '@/lib/auth-client'

export default function LeadsPage() {
  const router = useRouter()
  const [user] = useState<User | null>(readStoredUser)
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchFailed, setFetchFailed] = useState(false)
  const [leadToEdit, setLeadToEdit] = useState<Lead | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const activeEditLead = useMemo(() => {
    if (!leadToEdit) return null
    return leads.some((l) => l.id === leadToEdit.id) ? leadToEdit : null
  }, [leadToEdit, leads])

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setFetchFailed(false)

    try {
      const res = await fetch('/api/leads', {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      })
      const data = await res.json()

      if (res.status === 401) {
        toast.error('Session expired. Please login again.')
        clearAuth()
        router.push('/login')
        return
      }
      if (!res.ok) {
        setFetchFailed(true)
        toast.error(data.message || 'Failed to fetch leads')
        return
      }

      setLeads(data)
    } catch {
      setFetchFailed(true)
      toast.error('Failed to connect to server. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    void fetchLeads()
  }, [user, router, fetchLeads])

  const handleLogout = () => {
    clearAuth()
    router.push('/login')
  }

  const filteredLeads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return leads

    return leads.filter((lead) =>
      [lead.name, lead.email, lead.company].some((field) =>
        field.toLowerCase().includes(query)
      )
    )
  }, [leads, searchQuery])

  if (!user) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-gray-500">Redirecting to sign in...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Lead Management</h1>
            <p className="text-gray-500 mt-1 text-sm">
              Add, view and manage your leads
            </p>
            <p className="text-gray-500 mt-1 text-sm">
              Logged in as{' '}
              <span
                className={`font-medium px-2 py-0.5 rounded-full text-xs ${
                  user.role === 'admin'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {user.role.toUpperCase()}
              </span>{' '}
              {user.name}
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or company..."
              aria-label="Search leads"
              className="w-64 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {user.role === 'user' && (
          <div className="mb-6 bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg">
            You have view-only access. Contact admin to add or delete leads.
          </div>
        )}

        {user.role === 'admin' && (
          <LeadForm
            onLeadAdded={fetchLeads}
            editingLead={activeEditLead}
            onCancelEdit={() => setLeadToEdit(null)}
            token={getToken()}
          />
        )}

        {loading ? (
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center justify-center py-16 gap-3 text-gray-400">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <span className="text-sm">Loading leads...</span>
            </div>
          </div>
        ) : fetchFailed ? (
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="text-center py-16">
              <p className="text-gray-500 text-sm mb-4">
                Could not load leads. Please try again.
              </p>
              <button
                onClick={fetchLeads}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <LeadsTable
            leads={filteredLeads}
            searchQuery={searchQuery}
            totalCount={leads.length}
            onLeadDeleted={fetchLeads}
            onEditLead={(lead) => {
              setLeadToEdit(lead)
              toast('Edit the lead in the form above')
            }}
            editingLeadId={activeEditLead?.id ?? null}
            isAdmin={user.role === 'admin'}
            token={getToken()}
          />
        )}
      </div>
    </main>
  )
}
