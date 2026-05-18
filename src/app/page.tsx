'use client'

import { useState, useEffect, useCallback } from 'react'
import LeadForm from '@/components/LeadsForm'
import LeadsTable from '@/components/LeadsTable'
import { Lead } from '@/types/lead'

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>('')

  // Fetch All Leads 
  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/leads')
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Failed to fetch leads')
        return
      }

      setLeads(data)

    } catch (error) {
      setError('Failed to connect to server. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch on Mount
  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Lead Management</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Add, view and manage your leads
          </p>
        </div>

        {/* Add Lead Form */}
        <LeadForm onLeadAdded={fetchLeads} />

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
        ) : error ? (
          /* Fetch Error State */
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="text-center py-16">
              <p className="text-4xl mb-3">⚠️</p>
              <p className="text-red-500 text-sm mb-4">{error}</p>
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
            leads={leads}
            onLeadDeleted={fetchLeads}
          />
        )}

      </div>
    </main>
  )
}