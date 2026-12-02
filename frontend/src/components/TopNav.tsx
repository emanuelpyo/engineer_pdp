import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/machines', label: 'Machines' },
  { to: '/logs', label: 'Logs' },
  { to: '/settings', label: 'Settings' },
];

const TopNav = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-gray-800 p-2 text-white flex items-center space-x-4">
      {links.map((link) => (
        <Link key={link.to} to={link.to} className="hover:underline">
          {link.label}
        </Link>
      ))}
      {user ? (
        <div className="ml-auto flex items-center space-x-3">
          <span className="text-sm text-gray-300">{user.name}</span>
          <button onClick={() => void logout()} className="hover:underline">
            Logout
          </button>
        </div>
      ) : (
        <Link to="/login" className="ml-auto hover:underline">
          Login
        </Link>
      )}
    </nav>
  );
};

export default TopNav;
