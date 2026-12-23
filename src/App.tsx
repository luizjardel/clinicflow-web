
import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/layout/AdminLayout'

import Login from './pages/Login/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Patients from './pages/Patients/Patients'
import Doctors from './pages/Doctor/Doctors'
import Specialties from './pages/Specialties/Specialties'
import Appointments from './pages/Appointments/Appointments'
import Receptionists from './pages/Receptionists/Receptionists'

function App() {
  const [darkMode, setDarkMode] = useState(false)

  function handleToggleTheme() {
    setDarkMode((current) => !current)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <Login
              darkMode={darkMode}
              onToggleTheme={handleToggleTheme}
            />
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="pacientes" element={<Patients />} />
            <Route path="medicos" element={<Doctors />} />
            <Route path="especialidades" element={<Specialties />} />
            <Route path="agendamentos" element={<Appointments />} />
            <Route path="recepcionistas" element={<Receptionists />} />
          </Route>
        </Route>

        <Route
          path="/"
          element={<Navigate to="/admin" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/admin" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
