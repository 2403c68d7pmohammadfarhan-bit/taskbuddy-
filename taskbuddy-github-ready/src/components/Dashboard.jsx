import { useState } from 'react'
import useTasks from '../hooks/useTasks'
import Header from './Header'
import Toolbar from './Toolbar'
import Board from './Board'
import TaskDialog from './TaskDialog'

// The main screen after login: ties the header, filters, board and dialog together
export default function Dashboard({ token, user, signOut }) {
  const { tasks, live, createTask, updateTask, deleteTask } = useTasks(token, signOut)
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [dialog, setDialog] = useState(null) // null = closed, {} = new task, {task} = editing

  const shown = tasks.filter(t =>
    (!priority || t.priority === priority) &&
    (t.title + t.description).toLowerCase().includes(search.toLowerCase()))

  const run = async action => {
    try { await action() } catch (err) { alert(err.message) }
  }

  return (
    <main>
      <Header user={user} live={live} onNew={() => setDialog({})} onSignOut={signOut} />
      <Toolbar search={search} setSearch={setSearch} priority={priority} setPriority={setPriority} />
      <Board
        tasks={shown}
        user={user}
        onMove={(t, status) => run(() => updateTask(t.id, { status }))}
        onEdit={t => setDialog({ task: t })}
        onDelete={t => confirm(`Delete "${t.title}"?`) && run(() => deleteTask(t.id))}
      />
      {dialog && (
        <TaskDialog
          task={dialog.task}
          onSave={form => (dialog.task ? updateTask(dialog.task.id, form) : createTask(form))}
          onClose={() => setDialog(null)}
        />
      )}
    </main>
  )
}
