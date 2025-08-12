import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CurrencySelector from './CurrencySelector';

const Header = ({ user }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const isDebugMode = import.meta.env.VITE_DEBUG_MODE === 'true' || import.meta.env.VITE_APP_ENV === 'development';

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
         <header className="bg-white shadow-lg border-b border-orange-200">
       <div className="container mx-auto px-4">
         <div className="flex items-center justify-between h-20">
           {/* Logo/Brand */}
           <Link to="/" className="flex items-center space-x-3 group">
             <div className="w-20 h-20 transition-transform duration-300 group-hover:scale-110">
               <img 
                 src="/crb.png" 
                 alt="CRB Logo" 
                 className="h-full w-full object-contain drop-shadow-lg"
               />
             </div>
             <span className="text-2xl font-bold text-orange-600 tracking-wide"></span>
           </Link>

                     {/* Navigation Links */}
           <nav className="hidden md:flex items-center space-x-8">
             <Link to="/" className="text-gray-600 hover:text-orange-600 transition-all duration-300 font-medium">
               Home
             </Link>
             {user && (
               <Link to="/dashboard" className="text-gray-600 hover:text-orange-600 transition-all duration-300 font-medium">
                 Dashboard
               </Link>
             )}
             {user?.email === 'admin24@caribsell1.com' && (
               <Link to="/admin" className="text-gray-600 hover:text-orange-600 transition-all duration-300 font-medium">
                 Admin
               </Link>
             )}
             {isDebugMode && (
               <Link to="/debug" className="text-gray-600 hover:text-orange-600 transition-all duration-300 font-medium">
                 Debug
               </Link>
             )}
           </nav>

                     {/* Right Side - Currency Selector and User Menu */}
           <div className="flex items-center space-x-4">
             {/* Currency Selector */}
             <CurrencySelector />
             
             {/* User Menu */}
             {user ? (
               <div className="flex items-center space-x-4">
                 <span className="text-sm text-gray-600">
                   Welcome, {user.email}
                 </span>
                 <button
                   onClick={handleLogout}
                   className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                 >
                   Logout
                 </button>
               </div>
             ) : (
               <Link
                 to="/login"
                 className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
               >
                 Login
               </Link>
             )}
           </div>
        </div>
      </div>
    </header>
  );
};

export default Header; 