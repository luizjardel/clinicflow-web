
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useState } from 'react'

import Login from './pages/Login/Login'
import Dashboard from './pages/Dashboard/Dashboard'

import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/layout/AdminLayout'

function App() {
  const [darkMode, setDarkMode] = useState(false)

  function handleToggleTheme() {
    setDarkMode(current => !current)
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Página de login */}
        <Route
          path="/login"
          element={
            <Login
              darkMode={darkMode}
              onToggleTheme={handleToggleTheme}
            />
          }
        />

        {/* Rotas protegidas */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
          </Route>
        </Route>

        {/* Redirecionamento padrão */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
