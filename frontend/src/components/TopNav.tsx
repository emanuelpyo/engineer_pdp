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
    <nav className="flex w-full max-w-full items-center gap-2 overflow-x-hidden bg-gray-800 p-2 text-white sm:gap-4">
      {links.map((link) => (
        <Link key={link.to} to={link.to} className="hidden shrink-0 whitespace-nowrap text-sm hover:underline md:inline">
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
