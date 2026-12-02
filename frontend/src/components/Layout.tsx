import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/machines', label: 'Machines' },
  { to: '/logs', label: 'Breakdown Logs' },
  { to: '/settings', label: 'Settings' },
];

const Layout = () => {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-4 flex flex-col">
        <h2 className="text-xl font-bold mb-6">Eng Dashboard</h2>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? 'block py-2 px-3 bg-blue-500 text-white rounded'
                  : 'block py-2 px-3 text-gray-700 rounded hover:bg-gray-200'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-4 border-t pt-2">
          <div className="text-sm mb-2">{user?.name}</div>
          <button
            onClick={logout}
            className="w-full text-left py-1 px-2 text-red-600 hover:bg-gray-200 rounded"
          >
            Logout
          </button>
        </div>
      </aside>
      {/* Main */}
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
