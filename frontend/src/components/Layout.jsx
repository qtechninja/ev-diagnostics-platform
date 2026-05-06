import { NavLink, useNavigate } from 'react-router-dom';
import { Zap, LayoutDashboard, Activity, ShoppingBag, Car, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const navLinks = [
  { to: '/',               label: 'Dashboard',       icon: LayoutDashboard },
  { to: '/diagnostics',    label: 'Diagnostics',      icon: Activity },
  { to: '/recommendations',label: 'Recommendations',  icon: ShoppingBag },
  { to: '/vehicles',       label: 'Vehicles',         icon: Car },
];

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 bg-primary-600 rounded-lg">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold text-gray-900 tracking-tight">EV Diagnostics</span>
            </div>
            <div className="hidden sm:flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </NavLink>
              ))}
            </div>
            {/* Mobile nav */}
            <div className="sm:hidden flex gap-1">
              {navLinks.map(({ to, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `p-2 rounded-lg transition-colors duration-150 ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-500 hover:bg-gray-100'}`
                  }
                >
                  <Icon className="w-5 h-5" />
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
