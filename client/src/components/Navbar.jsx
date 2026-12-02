import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <Link to="/" className="brand">HireHub</Link>
      <nav>
        <NavLink to="/">Jobs</NavLink>
        {user?.role === 'candidate' && <NavLink to="/my-applications">My applications</NavLink>}
        {user?.role === 'recruiter' && (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/post-job">Post a job</NavLink>
          </>
        )}
        {user ? (
          <button
            className="btn ghost"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            Sign out ({user.name.split(' ')[0]})
          </button>
        ) : (
          <>
            <NavLink to="/login">Sign in</NavLink>
            <Link to="/register" className="btn">Create account</Link>
          </>
        )}
      </nav>
    </header>
  );
}
