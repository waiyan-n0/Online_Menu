import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import Alert from '../components/Alert.jsx';

const AdminLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [alertState, setAlertState] = useState({ type: 'error', error: null, message: '' });

    const navigate = useNavigate();
    const location = useLocation();
    const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`;

    const clearAlert = () => setAlertState({ type: 'error', error: null, message: '' });

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!username.trim() || !password) {
            setAlertState({type: 'warning', error: 'Please enter both username and password.', message: '',});
            return;
        }

        clearAlert();
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_URL}/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: username.trim(),
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok || data.con === false || !data.result?.token) {
                setAlertState({type: 'error', error: data.msg || data.message || 'Invalid admin credentials.', message: '',});
                return;
            }
            localStorage.setItem('adminToken', data.result.token);
            const redirectTo = location.state?.from?.pathname || '/admin';
            navigate(redirectTo, { replace: true });
        } catch (err) {
            console.error('Admin login error:', err);
            setAlertState({type: 'error', error: err, message: 'Unable to reach the server. Please check your connection and try again.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-white text-black px-4">
            <Alert type={alertState.type} error={alertState.error} message={alertState.message} onClose={clearAlert} />
            <form className="bg-white text-black p-6 rounded-2xl border-2 border-black w-full max-w-sm space-y-4"
                  onSubmit={handleLogin}
            >
                <div className="flex justify-center mb-2">
                    <div className="p-3 bg-blue-600 text-white rounded-full border-2 border-black">
                        <Lock className="w-6 h-6" />
                    </div>
                </div>

                <h2 className="text-xl font-bold text-black text-center">Super Admin Login</h2>
                <p className="text-xs text-black text-center">
                    Sign in to manage shops and super-admin routes.
                </p>

                <div>
                    <label className="block text-xs font-semibold text-black mb-1">Username</label>
                    <input type="text" placeholder="Enter admin username" autoComplete="username" required className="w-full px-3.5 py-2.5 bg-white text-black border border-black rounded-xl text-sm focus:outline-none focus:border-blue-600"
                           value={username} onChange={(e) => setUsername(e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-black mb-1">Password</label>
                    <div className="relative flex items-center">
                        <input type={showPassword ? 'text' : 'password'} placeholder="Enter admin password" autoComplete="current-password" required
                            className="w-full pl-3.5 pr-10 py-2.5 bg-white text-black border border-black rounded-xl text-sm focus:outline-none focus:border-blue-600"
                            value={password} onChange={(e) => setPassword(e.target.value)}
                        />
                        <button type="button" onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            title={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2.5 p-1 text-black hover:text-blue-600 transition-colors cursor-pointer"
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm border border-black transition-colors cursor-pointer disabled:opacity-60">
                    {isSubmitting ? 'Signing in...' : 'Login'}
                </button>

                <div className="text-center pt-2">
                    <Link to="/menu/login"
                          className="text-xs font-medium text-black hover:text-blue-600 inline-flex items-center justify-center gap-1"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" /> Shop Owner Login
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default AdminLogin;