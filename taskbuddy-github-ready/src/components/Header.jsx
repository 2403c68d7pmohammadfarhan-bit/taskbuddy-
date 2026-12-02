export default function Header({ user, live, onNew, onSignOut }) {
  return (
    <header>
      <h1>Taskbuddy</h1>
      <div className="who">
        <span className={'live' + (live ? ' on' : '')} title="Live updates" />
        <span>{user.name}{user.role === 'admin' && ' (admin)'}</span>
        <button className="primary" onClick={onNew}>New task</button>
        <button onClick={onSignOut}>Sign out</button>
      </div>
    </header>
  )
}
