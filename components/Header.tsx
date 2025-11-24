import React from 'react';
import { Gamepad2, LayoutDashboard, LogOut } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Header: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const isAdmin = location.pathname.startsWith('/admin');

    const handleLogout = () => {
        navigate('/');
    };

    return (
        <header className="sticky top-0 z-50 bg-[#0f172a]/90 backdrop-blur-md border-b border-cyan-900/50 shadow-lg shadow-cyan-900/20">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="relative">
                        <Gamepad2 className="w-8 h-8 text-cyan-400 group-hover:text-yellow-400 transition-colors duration-300" />
                        <div className="absolute inset-0 bg-cyan-400 blur-lg opacity-20 group-hover:opacity-40 animate-pulse"></div>
                    </div>
                    <span className="text-2xl font-bold tracking-wider brand-font bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 group-hover:from-yellow-400 group-hover:to-orange-500 transition-all duration-300">
                        SULTHAN FF
                    </span>
                </Link>

                <nav>
                    {isAdmin && (
                        <div className="flex gap-4">
                             <Link to="/" className="text-sm font-medium text-slate-400 hover:text-cyan-400 transition-colors">
                                View Store
                            </Link>
                            <button 
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-sm font-medium text-red-400 hover:text-red-300 transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                Exit Admin
                            </button>
                        </div>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;