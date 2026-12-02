import { useState } from 'react'
import { call } from '../api'

// Login / register screen
export default function Auth({ onSignIn }) {
  const [registering, setRegistering] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const set = key => e => setForm({ ...form, [key]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    try {
      onSignIn(await call(registering ? '/register' : '/login', 'POST', form))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="auth">
      <h1>Taskbuddy</h1>
      <p>{registering ? 'Create an account to start tracking tasks.' : 'Sign in to see your tasks.'}</p>
      <form onSubmit={submit}>
        {registering && (
          <>
            <label>Name</label>
            <input value={form.name} onChange={set('name')} required />
          </>
        )}
        <label>Email</label>
        <input type="email" value={form.email} onChange={set('email')} required />
        <label>Password</label>
        <input type="password" minLength={6} value={form.password} onChange={set('password')} required />
        <p className="err" role="alert">{error}</p>
        <button className="primary wide">{registering ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="link" onClick={() => { setRegistering(!registering); setError('') }}>
        {registering ? 'Have an account? Sign in' : 'New here? Create an account'}
      </button>
    </section>
  )
}
