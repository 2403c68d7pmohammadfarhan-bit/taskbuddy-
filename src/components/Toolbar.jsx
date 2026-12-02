export default function Toolbar({ search, setSearch, priority, setPriority }) {
  return (
    <div className="tools">
      <input
        type="search"
        placeholder="Search tasks"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      <select value={priority} onChange={e => setPriority(e.target.value)}>
        <option value="">All priorities</option>
        <option>high</option>
        <option>medium</option>
        <option>low</option>
      </select>
    </div>
  )
}
