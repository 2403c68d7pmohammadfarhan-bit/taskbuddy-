import { useState, useCallback } from 'react'
import './index.css'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))

  const signIn = data => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
  }
  const signOut = useCallback(() => {
    localStorage.clear()
    setToken(null)
    setUser(null)
  }, [])

  return token && user
    ? <Dashboard token={token} user={user} signOut={signOut} />
    : <Auth onSignIn={signIn} />
}
