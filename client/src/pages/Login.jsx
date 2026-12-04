import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Store, ArrowLeft, Eye, EyeOff } from "lucide-react";
import Alert from "../components/Alert.jsx";

const Login = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [alertState, setAlertState] = useState({ type: "error", error: null, message: "" });
    const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`;

    const clearAlert = () => setAlertState({ type: "error", error: null, message: "" });

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!username.trim() || !password) {
            setAlertState({
                type: "warning",
                error: "Please enter both email/username and password.",
                message: "",
            });
            return;
        }

        clearAlert();
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_URL}/menu/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: username.trim(),
                    email: username.trim(),
                    password,
                }),
            });
            const data = await response.json();

            if (!response.ok || data.con === false || !data.result?.token || !data.result?.slug) {
                setAlertState({
                    type: "error",
                    error: data.msg || data.message || "Invalid email or password.",
                    message: "",
                });
                return;
            }

            localStorage.setItem("token", data.result.token);
            localStorage.setItem("shopSlug", data.result.slug);
            navigate(`/menu/${data.result.slug}?mode#edit`);
        } catch (err) {
            console.error("Login error:", err);
            setAlertState({
                type: "error",
                error: err,
                message: "Network error while logging in.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-white text-black flex items-center justify-center px-4 py-8">
            <Alert type={alertState.type} error={alertState.error} message={alertState.message} onClose={clearAlert} />

            <form onSubmit={handleLogin}
                  className="flex flex-col gap-4 w-full max-w-sm p-6 sm:p-7 bg-white text-black border-2 border-black rounded-2xl"
            >
                <div className="flex flex-col items-center text-center space-y-2 pb-1">
                    <div className="p-3 rounded-xl bg-blue-600 text-white border border-black">
                        <Store className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-extrabold text-black">Shop Admin Login</h2>
                    <p className="text-xs text-black">
                        Sign in to manage your shop menu, categories, and items.
                    </p>
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-bold text-black">Gmail</label>
                    <input type="text" name="username" autoComplete="username" placeholder="Enter your email" required
                           className="w-full px-3.5 py-2.5 bg-white text-black border border-black rounded-xl text-sm focus:outline-none focus:border-blue-600"
                           value={username} onChange={(e) => setUsername(e.target.value)}
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-bold text-black">Password</label>
                    <div className="relative flex items-center">
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            autoComplete="current-password"
                            placeholder="Enter shop password"
                            required
                            className="w-full pl-3.5 pr-10 py-2.5 bg-white text-black border border-black rounded-xl text-sm focus:outline-none focus:border-blue-600"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            title={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-2.5 p-1 text-black hover:text-blue-600 transition-colors cursor-pointer"
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                <button type="submit" disabled={isSubmitting}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white border border-black rounded-xl text-sm font-bold transition-colors mt-1 cursor-pointer"
                >
                    {isSubmitting ? "Logging in..." : "Login to Menu"}
                </button>

                <div className="pt-3 border-t border-black flex items-center justify-between gap-2 text-xs font-semibold">
                    <Link to="/"
                          className="inline-flex items-center gap-1 text-black hover:text-blue-600 transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to Home
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default Login;