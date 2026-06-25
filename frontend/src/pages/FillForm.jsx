import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getForm, submitResponse } from '../api.js'
import toast from 'react-hot-toast'
import { Zap, CheckCircle } from 'lucide-react'

export default function FillForm() {
  const { id } = useParams()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [answers, setAnswers] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    getForm(id)
      .then(({ data }) => { setForm(data); setLoading(false) })
      .catch(() => { toast.error('Form not found'); setLoading(false) })
  }, [id])

  const setAns = (qid, val) => setAnswers(a => ({ ...a, [qid]: val }))

  const handleSubmit = async () => {
    if (!email || !email.includes('@')) return toast.error('Enter a valid email')
    const missing = form.questions.filter(q => !answers[q.id]?.toString().trim())
    if (missing.length) return toast.error('Please answer all questions')
    setSubmitting(true)
    try {
      await submitResponse(id, { email, answers })
      setDone(true)
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Submission failed')
    } finally { setSubmitting(false) }
  }

  const renderInput = (q) => {
    switch (q.type) {
      case 'textarea':
        return (
          <textarea
            className="input mt-1 min-h-[80px] resize-y"
            placeholder="Your answer..."
            value={answers[q.id] || ''}
            onChange={e => setAns(q.id, e.target.value)}
          />
        )
      case 'select':
        return (
          <div className="flex gap-3 mt-2">
            {['Yes', 'No'].map(opt => (
              <button
                key={opt}
                onClick={() => setAns(q.id, opt)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all duration-150
                  ${answers[q.id] === opt
                    ? 'bg-accent/20 border-accent text-accent'
                    : 'bg-ink-900 border-ink-600 text-ink-300 hover:border-ink-400'}`}
              >
                {opt}
              </button>
            ))}
          </div>
        )
      case 'rating':
        return (
          <div className="flex gap-2 mt-2">
            {[1,2,3,4,5].map(n => (
              <button
                key={n}
                onClick={() => setAns(q.id, n)}
                className={`w-10 h-10 rounded-xl text-sm font-mono border transition-all duration-150
                  ${Number(answers[q.id]) >= n
                    ? 'bg-accent/20 border-accent text-accent'
                    : 'bg-ink-900 border-ink-600 text-ink-400 hover:border-ink-400'}`}
              >
                {n}
              </button>
            ))}
          </div>
        )
      default:
        return (
          <input
            type={q.type === 'email' ? 'email' : q.type === 'number' ? 'number' : 'text'}
            className="input mt-1"
            placeholder="Your answer..."
            value={answers[q.id] || ''}
            onChange={e => setAns(q.id, e.target.value)}
          />
        )
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center">
      <div className="text-ink-400 text-sm">Loading form...</div>
    </div>
  )

  if (!form) return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center">
      <p className="text-red-400">Form not found.</p>
    </div>
  )

  if (done) return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-6">
      <div className="text-center max-w-sm animate-fade-up">
        <div className="w-16 h-16 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={32} className="text-accent" />
        </div>
        <h2 className="font-display text-2xl font-700 text-ink-50 mb-2">Response submitted!</h2>
        <p className="text-ink-400 text-sm">Thanks for filling out {form.title}. Your response has been recorded.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-ink-950 flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-lg animate-fade-up">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
            <Zap size={12} className="text-white" />
          </div>
          <span className="font-display text-sm font-600 text-ink-400">FormFlow</span>
        </div>

        <div className="card p-6 mb-5">
          <h1 className="font-display text-xl font-700 text-ink-50 mb-1">{form.title}</h1>
          {form.description && <p className="text-ink-400 text-sm">{form.description}</p>}
        </div>

        <div className="card p-5 mb-4">
          <label className="label">Your email address <span className="text-red-400 normal-case font-normal">*</span></label>
          <input
            type="email"
            className="input mt-1"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-4 stagger mb-6">
          {form.questions.map((q, i) => (
            <div key={q.id} className="card p-5">
              <label className="block text-sm font-medium text-ink-200 mb-0.5">
                <span className="font-mono text-accent text-xs mr-2">{i + 1}.</span>
                {q.text}
                <span className="text-red-400 ml-1">*</span>
              </label>
              {renderInput(q)}
            </div>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="btn-primary w-full justify-center py-3 text-base"
        >
          {submitting ? 'Submitting...' : 'Submit Response'}
        </button>
      </div>
    </div>
  )
}