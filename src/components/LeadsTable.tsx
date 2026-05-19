'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { Lead } from '@/types/lead'

interface LeadsTableProps {
  leads: Lead[]
  searchQuery?: string
  totalCount?: number
  onLeadDeleted: () => void
  onEditLead: (lead: Lead) => void
  editingLeadId: number | null
  isAdmin: boolean,
  token: string
}

export default function LeadsTable({
  leads,
  searchQuery = '',
  totalCount,
  onLeadDeleted,
  onEditLead,
  editingLeadId,
  isAdmin,
  token
}: LeadsTableProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null)

  // Handle Delete
  const handleDelete = async (id: number) => {
    const confirmed = confirm('Are you sure you want to delete this lead?')
    if (!confirmed) return

    setDeletingId(id)

    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.message || 'Failed to delete lead')
        return
      }

      toast.success('Lead deleted successfully')
      onLeadDeleted()
    } catch {
      toast.error('Failed to connect to server. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  //  Format Date
  const formatDate = (dateStr: string | Date) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">
        All Leads
        <span className="ml-2 text-sm font-normal text-gray-400">
          {searchQuery.trim() && totalCount !== undefined
            ? `(${leads.length} of ${totalCount})`
            : `(${leads.length} total)`}
        </span>
      </h2>

      {/* Empty State */}
      {leads.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-md">
            {searchQuery.trim()
              ? `No leads match "${searchQuery.trim()}".`
              : 'No leads yet. Add your first lead above.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">

            {/* Table Head */}
            <thead>
              <tr className="border-b border-gray-100">
                <th className="pb-3 font-medium text-gray-500">#</th>
                <th className="pb-3 font-medium text-gray-500">Name</th>
                <th className="pb-3 font-medium text-gray-500">Email</th>
                <th className="pb-3 font-medium text-gray-500">Company</th>
                <th className="pb-3 font-medium text-gray-500">Created At</th>
                {isAdmin && (
                  <th className="pb-3 font-medium text-gray-500">Action</th>
                )}
              </tr>
            </thead>

            {/* Table Body */}
            <tbody>
              {leads.map((lead, index) => (
                <tr
                  key={lead.id}
                  className="border-b border-gray-50 hover:bg-gray-50 transition"
                >
                  <td className="py-3 text-gray-400">{index + 1}</td>
                  <td className="py-3 font-medium text-gray-800">{lead.name}</td>
                  <td className="py-3 text-gray-600">{lead.email}</td>
                  <td className="py-3 text-gray-600">{lead.company}</td>
                  <td className="py-3 text-gray-400">{formatDate(lead.created_at)}</td>
                  {isAdmin && (
                    <td className="py-3 space-x-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(lead.id)}
                        disabled={deletingId === lead.id}
                        className="px-3 py-1 bg-red-50 text-red-600 text-xs font-medium rounded-lg hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                      >
                        {deletingId === lead.id ? 'Deleting...' : 'Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditLead(lead)}
                        disabled={editingLeadId === lead.id}
                        className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                      >
                        {editingLeadId === lead.id ? 'Editing' : 'Update'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}
    </div>
  )
}
