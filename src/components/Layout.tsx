import React from 'react';
import { Compass, BookOpen, Clock, User, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LayoutProps {
    children: React.ReactNode;
    user: any;
    onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
    return (
        <div className="min-h-screen flex flex-col">
            <header className="bg-white border-b border-sand shadow-sm sticky top-0 z-10">
                <div className="container py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-forest p-2 rounded-md">
                            <Compass className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl leading-tight">Academia de Prompts</h1>
                            <p className="text-xs text-forest font-semibold uppercase tracking-wider">Turismo & Hostelería</p>
                        </div>
                    </div>

                    {user && (
                        <nav className="flex items-center gap-6">
                            <div className="hidden md:flex items-center gap-6 text-sm font-medium">
                                <a href="#" className="flex items-center gap-1 hover:text-terracotta"><BookOpen size={16} /> Tutoría</a>
                                <a href="#" className="flex items-center gap-1 hover:text-terracotta"><Clock size={16} /> Historial</a>
                            </div>
                            <div className="flex items-center gap-3 pl-6 border-l border-sand">
                                <div className="text-right hidden sm:block">
                                    <p className="text-xs font-bold text-navy">{user.user_metadata?.username || 'Estudiante'}</p>
                                    <p className="text-[10px] text-text-muted">Plan Base</p>
                                </div>
                                <button
                                    onClick={onLogout}
                                    className="p-2 rounded-full hover:bg-sand text-navy transition-colors"
                                    title="Cerrar sesión"
                                >
                                    <LogOut size={20} />
                                </button>
                            </div>
                        </nav>
                    )}
                </div>
            </header>

            <main className="flex-grow container py-8">
                {children}
            </main>

            <footer className="bg-navy text-white py-12 mt-12">
                <div className="container">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Compass className="text-terracotta" size={24} />
                                <span className="text-xl font-bold">HostelerIA</span>
                            </div>
                            <p className="text-sand/70 text-sm max-width-md">
                                Llevando la excelencia del servicio al mundo de la Inteligencia Artificial.
                                Formando a los líderes del turismo de mañana.
                            </p>
                        </div>
                        <div className="text-left md:text-right text-xs text-sand/50">
                            <p>&copy; {new Date().getFullYear()} HostelerIA Academy. Todos los derechos reservados.</p>
                            <p className="mt-1">Diseñado para la excelencia en el servicio al cliente.</p>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
