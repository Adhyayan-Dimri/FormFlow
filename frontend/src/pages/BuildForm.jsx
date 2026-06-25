import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createForm } from '../api.js'
import toast from 'react-hot-toast'
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react'

const QUESTION_TYPES = [
  { value: 'text',     label: 'Short text' },
  { value: 'textarea', label: 'Long text' },
  { value: 'number',   label: 'Number' },
  { value: 'select',   label: 'Yes / No' },
  { value: 'rating',   label: 'Rating 1-5' },
  { value: 'email',    label: 'Email' },
]

let qId = 1
const newQ = () => ({ id: String(qId++), text: '', type: 'text' })

export default function BuildForm() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [questions, setQuestions] = useState([newQ()])
  const [saving, setSaving] = useState(false)

  const addQ    = () => setQuestions(qs => [...qs, newQ()])
  const removeQ = (id) => setQuestions(qs => qs.filter(q => q.id !== id))
  const updateQ = (id, key, val) =>
    setQuestions(qs => qs.map(q => q.id === id ? { ...q, [key]: val } : q))

  const handleSave = async () => {
    if (!title.trim()) return toast.error('Please enter a form title')
    if (questions.some(q => !q.text.trim())) return toast.error('All questions need text')
    setSaving(true)
    try {
      await createForm({ title, description: desc, questions })
      toast.success('Form created!')
      navigate('/')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to create form')
    } finally { setSaving(false) }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8 animate-fade-up">
        <button onClick={() => navigate('/')} className="btn-ghost py-2 px-2.5">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-700 text-ink-50 tracking-tight">Build a form</h1>
          <p className="text-ink-400 text-sm mt-0.5">Add your questions and save to share</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          <Save size={15} />
          {saving ? 'Saving...' : 'Save Form'}
        </button>
      </div>

      <div className="card p-5 mb-5 animate-fade-up space-y-4">
        <div>
          <label className="label">Form title *</label>
          <input
            className="input"
            placeholder="e.g. Customer Feedback Survey"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Description</label>
          <input
            className="input"
            placeholder="A short description (optional)"
            value={desc}
            onChange={e => setDesc(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-3 stagger mb-4">
        {questions.map((q, i) => (
          <div key={q.id} className="card p-4 group">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xs font-mono text-ink-500 w-5 text-right shrink-0">
                {i + 1}
              </span>
              <input
                className="input flex-1"
                placeholder="Type your question here..."
                value={q.text}
                onChange={e => updateQ(q.id, 'text', e.target.value)}
              />
              <select
                className="input w-36 shrink-0"
                value={q.type}
                onChange={e => updateQ(q.id, 'type', e.target.value)}
              >
                {QUESTION_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <button
                onClick={() => removeQ(q.id)}
                disabled={questions.length === 1}
                className="btn-danger py-2 px-2 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-20 disabled:cursor-not-allowed"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={addQ} className="btn-ghost w-full justify-center py-3 border-dashed">
        <Plus size={15} /> Add question
      </button>
    </div>
  )
}