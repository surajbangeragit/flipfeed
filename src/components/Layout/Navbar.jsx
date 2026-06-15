import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { FiHome, FiUser, FiLogOut } from 'react-icons/fi'
import '../../styles/navbar.css'

export default function Navbar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <NavLink to="/feed" className="navbar-brand">
        FlipFeed
      </NavLink>

      <div className="navbar-links">
        <NavLink
          to="/feed"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <FiHome size={16} />
          Feed
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <FiUser size={16} />
          Profile
        </NavLink>

        <button className="nav-logout" onClick={handleLogout}>
          <FiLogOut size={14} style={{ marginRight: 4 }} />
          Logout
        </button>
      </div>
    </nav>
  )
}
