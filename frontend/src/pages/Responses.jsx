import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getResponses, generateSummary } from '../api.js'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Users, Sparkles, Copy, Mail,
  Clock, ChevronDown, ChevronUp, Loader2
} from 'lucide-react'

export default function Responses() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [summary, setSummary]   = useState('')
  const [sumLoading, setSumLoading] = useState(false)
  const [expanded, setExpanded] = useState({})

  useEffect(() => {
    getResponses(id)
      .then(({ data }) => { setData(data); setLoading(false) })
      .catch(() => { toast.error('Failed to load responses'); setLoading(false) })
  }, [id])

  const handleSummary = async () => {
    setSumLoading(true)
    try {
      const { data: d } = await generateSummary(id)
      setSummary(d.summary)
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Summary failed')
    } finally { setSumLoading(false) }
  }

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/forms/${id}/fill`)
    toast.success('Fill link copied!')
  }

  const fmtDate = (iso) => new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

  if (loading) return (
    <div className="p-8 text-ink-400 text-sm">Loading responses…</div>
  )
  if (!data) return (
    <div className="p-8 text-red-400">Failed to load.</div>
  )

  const { form, responses } = data

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-start gap-4 mb-8 animate-fade-up">
        <button onClick={() => navigate('/')} className="btn-ghost py-2 px-2.5 mt-0.5">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-700 text-ink-50 tracking-tight">{form.title}</h1>
          <div className="flex items-center gap-4 mt-1.5 text-xs text-ink-400">
            <span className="flex items-center gap-1"><Users size={12} /> {responses.length} responses</span>
            <span className="flex items-center gap-1"><Mail size={12} /> {form.questions.length} questions</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={copyLink} className="btn-ghost text-xs py-2">
            <Copy size={13} /> Share link
          </button>
          <button
            onClick={handleSummary}
            disabled={sumLoading || responses.length === 0}
            className="btn-primary text-xs py-2 disabled:opacity-50"
          >
            {sumLoading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            {sumLoading ? 'Generating…' : 'AI Summary'}
          </button>
        </div>
      </div>

      {/* AI Summary */}
      {(summary || sumLoading) && (
        <div className="card p-5 mb-6 border-accent/30 bg-accent/5 animate-fade-up">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} className="text-accent" />
            <span className="text-xs font-medium text-accent uppercase tracking-wider">AI Summary</span>
          </div>
          {sumLoading ? (
            <div className="flex items-center gap-3 text-ink-400 text-sm">
              <Loader2 size={14} className="animate-spin" />
              Analysing {responses.length} responses…
            </div>
          ) : (
            <p className="text-ink-200 text-sm leading-relaxed whitespace-pre-wrap">{summary}</p>
          )}
        </div>
      )}

      {/* No responses */}
      {responses.length === 0 ? (
        <div className="text-center py-20 animate-fade-up">
          <div className="w-14 h-14 rounded-2xl bg-ink-800 border border-ink-600 flex items-center justify-center mx-auto mb-4">
            <Users size={24} className="text-ink-500" />
          </div>
          <h3 className="font-display font-600 text-ink-300 mb-2">No responses yet</h3>
          <p className="text-ink-500 text-sm mb-5">Share the link with people to start collecting</p>
          <button onClick={copyLink} className="btn-ghost">
            <Copy size={14} /> Copy share link
          </button>
        </div>
      ) : (
        <div className="space-y-3 stagger">
          {responses.map((r, i) => {
            const open = expanded[r.id]
            return (
              <div key={r.id} className="card overflow-hidden">
                <button
                  onClick={() => setExpanded(e => ({ ...e, [r.id]: !open }))}
                  className="w-full flex items-center gap-4 p-4 text-left hover:bg-ink-700 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-accent/15 border border-accent/20 flex items-center justify-center shrink-0">
                    <span className="text-xs font-mono text-accent font-500">{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink-100 truncate">{r.email}</p>
                    <p className="text-xs text-ink-500 flex items-center gap-1 mt-0.5">
                      <Clock size={10} /> {fmtDate(r.submitted_at)}
                    </p>
                  </div>
                  {open ? <ChevronUp size={15} className="text-ink-400 shrink-0" /> : <ChevronDown size={15} className="text-ink-400 shrink-0" />}
                </button>

                {open && (
                  <div className="border-t border-ink-700 p-4 space-y-3">
                    {form.questions.map((q, qi) => (
                      <div key={q.id}>
                        <p className="text-xs text-ink-500 mb-0.5">
                          <span className="font-mono text-accent/70">{qi + 1}. </span>{q.text}
                        </p>
                        <p className="text-sm text-ink-200 bg-ink-900 rounded-lg px-3 py-2">
                          {r.answers[q.id] ?? <span className="text-ink-600 italic">No answer</span>}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
