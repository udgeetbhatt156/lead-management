'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import toast from 'react-hot-toast'
import LeadForm from '@/components/LeadsForm'
import LeadsTable from '@/components/LeadsTable'
import { Lead } from '@/types/lead'

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [fetchFailed, setFetchFailed] = useState(false)
  const [leadToEdit, setLeadToEdit] = useState<Lead | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredLeads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return leads

    return leads.filter((lead) =>
      [lead.name, lead.email, lead.company].some((field) =>
        field.toLowerCase().includes(query)
      )
    )
  }, [leads, searchQuery])

  // Fetch All Leads 
  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setFetchFailed(false)

    try {
      const res = await fetch('/api/leads')
      const data = await res.json()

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
  }, [])

  // Fetch on Mount
  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  // Stop editing if that lead is no longer in the list (e.g. deleted elsewhere)
  useEffect(() => {
    if (leadToEdit && !leads.some((l) => l.id === leadToEdit.id)) {
      setLeadToEdit(null)
    }
  }, [leads, leadToEdit])

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Page Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
          <h1 className="text-3xl font-bold text-gray-900">Lead Management</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Add, view and manage your leads
          </p>
          </div>
        <div className='flex gap-2'>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, or company..."
            aria-label="Search leads"
            className="w-64 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>
        </div>

        {/* Add / edit lead (same form) */}
        <LeadForm
          onLeadAdded={fetchLeads}
          editingLead={leadToEdit}
          onCancelEdit={() => setLeadToEdit(null)}
        />

        {/* Loading State */}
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
          /* Leads Table */
          <LeadsTable
            leads={filteredLeads}
            searchQuery={searchQuery}
            totalCount={leads.length}
            onLeadDeleted={fetchLeads}
            onEditLead={(lead) => {
              setLeadToEdit(lead)
              toast('Edit the lead in the form above')
            }}
            editingLeadId={leadToEdit?.id ?? null}
          />
        )}

      </div>
    </main>
  )
}