import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getForms, deleteForm } from '../api.js'
import toast from 'react-hot-toast'
import {
  Plus, FileText, Users, Trash2, ExternalLink,
  BarChart2, Copy, Clock
} from 'lucide-react'

export default function Dashboard() {
  const [forms, setForms] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = async () => {
    try {
      const { data } = await getForms()
      setForms(data)
    } catch { toast.error('Failed to load forms') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!confirm('Delete this form and all its responses?')) return
    try {
      await deleteForm(id)
      toast.success('Form deleted')
      load()
    } catch { toast.error('Delete failed') }
  }

  const copyLink = (e, id) => {
    e.stopPropagation()
    const url = `${window.location.origin}/forms/${id}/fill`
    navigator.clipboard.writeText(url)
    toast.success('Fill link copied!')
  }

  const fmtDate = (iso) => {
    const d = new Date(iso)
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-end justify-between mb-8 animate-fade-up">
        <div>
          <h1 className="font-display text-3xl font-800 text-ink-50 tracking-tight">Your Forms</h1>
          <p className="text-ink-400 mt-1 text-sm">Create forms, collect responses, get AI summaries</p>
        </div>
        <button onClick={() => navigate('/forms/new')} className="btn-primary">
          <Plus size={16} /> New Form
        </button>
      </div>

      {/* Stats row */}
      {forms.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8 stagger">
          <div className="card p-4">
            <p className="label">Total Forms</p>
            <p className="text-2xl font-display font-700 text-ink-50">{forms.length}</p>
          </div>
          <div className="card p-4">
            <p className="label">Total Responses</p>
            <p className="text-2xl font-display font-700 text-accent">
              {forms.reduce((a, f) => a + f.response_count, 0)}
            </p>
          </div>
          <div className="card p-4">
            <p className="label">Avg Responses</p>
            <p className="text-2xl font-display font-700 text-ink-50">
              {forms.length ? (forms.reduce((a, f) => a + f.response_count, 0) / forms.length).toFixed(1) : 0}
            </p>
          </div>
        </div>
      )}

      {/* Forms grid */}
      {loading ? (
        <div className="text-center py-20 text-ink-400">Loading...</div>
      ) : forms.length === 0 ? (
        <div className="text-center py-24 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl bg-ink-800 border border-ink-600 flex items-center justify-center mx-auto mb-4">
            <FileText size={28} className="text-ink-400" />
          </div>
          <h3 className="font-display text-lg font-600 text-ink-200 mb-2">No forms yet</h3>
          <p className="text-ink-400 text-sm mb-6">Create your first form to start collecting responses</p>
          <button onClick={() => navigate('/forms/new')} className="btn-primary">
            <Plus size={16} /> Create a form
          </button>
        </div>
      ) : (
        <div className="grid gap-4 stagger">
          {forms.map(form => (
            <div
              key={form.id}
              onClick={() => navigate(`/forms/${form.id}/responses`)}
              className="card card-hover p-5 cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-display font-600 text-ink-50 text-base truncate">
                      {form.title}
                    </h3>
                    {form.response_count > 0 && (
                      <span className="badge bg-accent/15 text-accent border border-accent/20 shrink-0">
                        {form.response_count} {form.response_count === 1 ? 'response' : 'responses'}
                      </span>
                    )}
                  </div>
                  {form.description && (
                    <p className="text-sm text-ink-400 truncate mb-3">{form.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-ink-500">
                    <span className="flex items-center gap-1">
                      <FileText size={12} /> {form.questions.length} questions
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {fmtDate(form.created_at)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    onClick={(e) => copyLink(e, form.id)}
                    className="btn-ghost py-1.5 px-2.5 text-xs"
                    title="Copy fill link"
                  >
                    <Copy size={13} /> Share
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/forms/${form.id}/responses`) }}
                    className="btn-ghost py-1.5 px-2.5 text-xs"
                  >
                    <BarChart2 size={13} /> View
                  </button>
                  <button
                    onClick={(e) => handleDelete(e, form.id)}
                    className="btn-danger py-1.5 px-2.5 text-xs"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
