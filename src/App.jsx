import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Login from '../pages/Login.jsx'
import Dashboard from '../pages/Dashboard.jsx'
import NewTicket from '../pages/NewTicket.jsx'      // se já criou
import Profile from '../pages/Profile.jsx'
import Users from '../pages/Users.jsx'

function RequireAuth({ children }) {
  const { ready, user } = useAuth()
  if (!ready) return <div className="min-h-screen grid place-items-center text-zinc-500">Carregando…</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RequireAdmin({ children }) {
  const { user } = useAuth()
  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN'
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App(){
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login/>} />

        <Route path="/" element={
          <RequireAuth><Dashboard/></RequireAuth>
        } />

        <Route path="/new" element={
          <RequireAuth><NewTicket/></RequireAuth>
        } />

        <Route path="/profile" element={
          <RequireAuth><Profile/></RequireAuth>
        } />

        <Route path="/users" element={
          <RequireAuth><RequireAdmin><Users/></RequireAdmin></RequireAuth>
        } />

      


        <Route path="/overview" element={
          <RequireAuth><div className="p-6">Dashboard (placeholder)</div></RequireAuth>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
