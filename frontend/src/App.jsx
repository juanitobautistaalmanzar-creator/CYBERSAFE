import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { isAuth } from './services/auth'
import Login         from './pages/Login'
import Register      from './pages/Register'
import Dashboard     from './pages/Dashboard'
import PasswordVault from './pages/PasswordVault'
import PortScanner   from './pages/PortScanner'
import ActivityLogs  from './pages/ActivityLogs'
import Settings      from './pages/Settings'
import Layout        from './components/layout/Sidebar'

const Private = ({ children }) => isAuth() ? children : <Navigate to="/login" />

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Private><Layout /></Private>}>
          <Route index              element={<Dashboard />} />
          <Route path="vault"       element={<PasswordVault />} />
          <Route path="scanner"     element={<PortScanner />} />
          <Route path="logs"        element={<ActivityLogs />} />
          <Route path="settings"    element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
