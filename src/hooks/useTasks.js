import { useState, useEffect, useCallback } from 'react'
import { call } from '../api'

// Loads tasks, keeps them fresh through a WebSocket, and exposes create/update/delete
export default function useTasks(token, signOut) {
  const [tasks, setTasks] = useState([])
  const [live, setLive] = useState(false)

  const api = useCallback((p, m, b) => call(p, m, b, token, signOut), [token, signOut])

  const load = useCallback(async () => {
    try { setTasks(await api('/tasks')) } catch { /* signed out */ }
  }, [api])

  useEffect(() => {
    load()
    let ws, timer, closed = false
    const connect = () => {
      const proto = location.protocol === 'https:' ? 'wss' : 'ws'
      ws = new WebSocket(`${proto}://${location.host}/ws?token=${token}`)
      ws.onopen = () => setLive(true)
      ws.onmessage = load
      ws.onclose = () => { setLive(false); if (!closed) timer = setTimeout(connect, 2000) }
    }
    connect()
    return () => { closed = true; clearTimeout(timer); ws.close() }
  }, [token, load])

  const createTask = async form => { await api('/tasks', 'POST', form); load() }
  const updateTask = async (id, form) => { await api('/tasks/' + id, 'PUT', form); load() }
  const deleteTask = async id => { await api('/tasks/' + id, 'DELETE'); load() }

  return { tasks, live, createTask, updateTask, deleteTask }
}
