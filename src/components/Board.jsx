import { COLS } from '../constants'
import TaskCard from './TaskCard'

// Three columns: To do, In progress, Done
export default function Board({ tasks, user, onMove, onEdit, onDelete }) {
  return (
    <div className="board">
      {COLS.map(([key, label], index) => {
        const items = tasks.filter(t => t.status === key)
        return (
          <section className="col" key={key}>
            <h2>{label}<span>{items.length}</span></h2>
            {items.length === 0 && <div className="empty">Nothing here yet.</div>}
            {items.map(t => (
              <TaskCard
                key={t.id}
                task={t}
                user={user}
                prev={COLS[index - 1]}
                next={COLS[index + 1]}
                onMove={onMove}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </section>
        )
      })}
    </div>
  )
}
