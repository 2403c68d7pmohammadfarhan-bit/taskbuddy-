// One task. prev/next are the neighbouring columns as [key, label], or undefined.
export default function TaskCard({ task, user, prev, next, onMove, onEdit, onDelete }) {
  const today = new Date().toISOString().slice(0, 10)
  const overdue = task.status !== 'done' && task.due && task.due < today

  return (
    <article className={`task ${task.priority} ${task.status}`}>
      <h3>{task.title}</h3>
      {task.description && <p>{task.description}</p>}
      <div className="meta">
        <span>{task.priority} priority</span>
        {task.due && <span className={overdue ? 'late' : ''}>Due {task.due}</span>}
        {user.role === 'admin' && task.owner && <span>{task.owner}</span>}
      </div>
      <div className="acts">
        {prev && <button onClick={() => onMove(task, prev[0])}>&larr; {prev[1]}</button>}
        {next && <button onClick={() => onMove(task, next[0])}>{next[1]} &rarr;</button>}
        <button onClick={() => onEdit(task)}>Edit</button>
        <button className="danger" onClick={() => onDelete(task)}>Delete</button>
      </div>
    </article>
  )
}
