import React, { useState } from 'react';
import { LogIn, UserPlus, Mail, Lock, User as UserIcon, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthViewProps {
    onAuthSuccess: (user: any) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { data, error: loginError } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (loginError) throw loginError;
                onAuthSuccess(data.user);
            } else {
                const { data, error: signUpError } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { username },
                    },
                });
                if (signUpError) throw signUpError;
                if (data.user) {
                    onAuthSuccess(data.user);
                } else {
                    setError('Revisa tu correo para confirmar el registro.');
                }
            }
        } catch (err: any) {
            setError(err.message || 'Ocurrió un error inesperado.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-12">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold mb-2 text-navy">
                    {isLogin ? 'Bienvenido de nuevo' : 'Únete a la Academia'}
                </h2>
                <p className="text-text-muted">
                    {isLogin
                        ? 'Accede a tus herramientas de optimización'
                        : 'Comienza tu viaje hacia la excelencia en IA Turística'}
                </p>
            </div>

            <div className="card">
                <div className="flex mb-8 bg-sand p-1 rounded-md">
                    <button
                        className={`flex-1 py-2 text-sm font-bold rounded transition-all ${isLogin ? 'bg-white shadow-sm text-forest' : 'text-text-muted hover:text-navy'}`}
                        onClick={() => setIsLogin(true)}
                    >
                        Iniciar Sesión
                    </button>
                    <button
                        className={`flex-1 py-2 text-sm font-bold rounded transition-all ${!isLogin ? 'bg-white shadow-sm text-forest' : 'text-text-muted hover:text-navy'}`}
                        onClick={() => setIsLogin(false)}
                    >
                        Registrarse
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="form-group">
                            <label className="form-label">Nombre de usuario</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                                    <UserIcon size={18} />
                                </span>
                                <input
                                    type="text"
                                    className="form-input pl-10"
                                    placeholder="Tu nombre o empresa"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Correo Electrónico</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                                <Mail size={18} />
                            </span>
                            <input
                                type="email"
                                className="form-input pl-10"
                                placeholder="email@ejemplo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Contraseña</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                                <Lock size={18} />
                            </span>
                            <input
                                type="password"
                                className="form-input pl-10"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 mb-6 bg-red-50 text-red-600 border border-red-100 rounded-md text-sm text-center">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary w-full justify-center py-3 text-lg"
                        disabled={loading}
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={24} />
                        ) : (
                            isLogin ? <><LogIn size={20} /> Entrar</> : <><UserPlus size={20} /> Crear Cuenta</>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AuthView;
