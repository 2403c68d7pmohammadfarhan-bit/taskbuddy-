import { useState, useEffect, useRef } from 'react'

// Pop-up form used for both creating and editing a task
export default function TaskDialog({ task, onSave, onClose }) {
  const ref = useRef()
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    due: task?.due || '',
  })
  const [error, setError] = useState('')
  const set = key => e => setForm({ ...form, [key]: e.target.value })

  useEffect(() => { ref.current.showModal() }, [])

  const submit = async e => {
    e.preventDefault()
    try { await onSave(form); onClose() } catch (err) { setError(err.message) }
  }

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{task ? 'Edit task' : 'New task'}</h2>
        <label>Title</label>
        <input value={form.title} onChange={set('title')} maxLength={120} required autoFocus />
        <label>Details</label>
        <textarea rows={3} value={form.description} onChange={set('description')} maxLength={500} />
        <div className="row">
          <div>
            <label>Priority</label>
            <select value={form.priority} onChange={set('priority')}>
              <option>low</option><option>medium</option><option>high</option>
            </select>
          </div>
          <div>
            <label>Due date</label>
            <input type="date" value={form.due} onChange={set('due')} />
          </div>
        </div>
        <p className="err" role="alert">{error}</p>
        <div className="btns">
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="primary">Save task</button>
        </div>
      </form>
    </dialog>
  )
}
