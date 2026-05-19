'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { Lead } from '@/types/lead'

interface LeadFormProps {
  onLeadAdded: () => void
  editingLead: Lead | null
  onCancelEdit: () => void
  token: string
}

interface FormData {
  name: string
  email: string
  company: string
}

interface FormErrors {
  name?: string
  email?: string
  company?: string
}

function getInitialFormData(editingLead: Lead | null): FormData {
  if (!editingLead) {
    return { name: '', email: '', company: '' }
  }
  return {
    name: editingLead.name,
    email: editingLead.email,
    company: editingLead.company ?? '',
  }
}

function LeadFormFields({
  onLeadAdded,
  editingLead,
  onCancelEdit,
  token,
}: LeadFormProps) {
  const [formData, setFormData] = useState<FormData>(() =>
    getInitialFormData(editingLead)
  )

  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState<boolean>(false)

  //Validation
  const validate = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Enter a valid email address'
      }
    }

    if (!formData.company.trim()) {
      newErrors.company = 'Company is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle Input Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // clear error on typing
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleCancelEdit = () => {
    setFormData({ name: '', email: '', company: '' })
    setErrors({})
    onCancelEdit()
  }

  // Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setLoading(true)

    const isEdit = Boolean(editingLead)
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      company: formData.company.trim(),
    }

    try {
      const res = await fetch(
        isEdit ? `/api/leads/${editingLead!.id}` : '/api/leads',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.message || 'Something went wrong')
        return
      }

      setFormData({ name: '', email: '', company: '' })
      setErrors({})
      toast.success(
        isEdit ? 'Lead updated successfully!' : 'Lead added successfully!'
      )
      if (isEdit) {
        onCancelEdit()
      }
      onLeadAdded()
    } catch {
      toast.error('Failed to connect to server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const isEdit = Boolean(editingLead)

  return (
    <div className="bg-white rounded-2xl shadow p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">
        {isEdit ? 'Edit lead' : 'Add New Lead'}
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">

          {/* Name Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className={`w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition
                ${errors.name ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className={`w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition
                ${errors.email ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* Company Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
              placeholder="Acme Corp"
              className={`w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition
                ${errors.company ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
            />
            {errors.company && (
              <p className="text-red-500 text-xs mt-1">{errors.company}</p>
            )}
          </div>

        </div>

        <div className="flex flex-wrap gap-2">
          {isEdit && (
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={loading}
              className="px-6 py-2 bg-gray-100 text-gray-800 text-sm font-medium rounded-lg hover:bg-gray-200 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Saving...
              </span>
            ) : (
              isEdit ? 'Save changes' : 'Add Lead'
            )}
          </button>
        </div>

      </form>
    </div>
  )
}

export default function LeadForm(props: LeadFormProps) {
  return <LeadFormFields key={props.editingLead?.id ?? 'new'} {...props} />
}
