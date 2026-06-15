import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './components/Auth/Login'
import Register from './components/Auth/Register'
import ForgotPassword from './components/Auth/ForgotPassword'
import Feed from './components/Feed/Feed'
import Profile from './components/Profile/Profile'
import Navbar from './components/Layout/Navbar'
import './styles/global.css'

// Wrapper for routes that need a logged-in user
function ProtectedRoute({ children }) {
  const { currentUser } = useAuth()
  return currentUser ? children : <Navigate to="/login" replace />
}

// Layout with Navbar for authenticated pages
function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  )
}

function AppRoutes() {
  const { currentUser } = useAuth()

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/feed" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={currentUser ? <Navigate to="/feed" replace /> : <Register />}
      />
      <Route
        path="/forgot-password"
        element={currentUser ? <Navigate to="/feed" replace /> : <ForgotPassword />}
      />

      {/* Protected */}
      <Route
        path="/feed"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Feed />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Profile />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Default */}
      <Route
        path="*"
        element={<Navigate to={currentUser ? '/feed' : '/login'} replace />}
      />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
