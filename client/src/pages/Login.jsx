import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const API_URL = `http://${window.location.hostname}:3000`;

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setIsSubmitting(true);
        try {
            const response = await fetch(`${API_URL}/menu/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();

            if (!response.ok || data.con === false || !data.result?.token || !data.result?.slug) {
                setErrorMsg(data.msg || data.message || "Invalid username or password.");
                return;
            }
            localStorage.setItem("token", data.result.token);
            localStorage.setItem("shopSlug", data.result.slug);
            navigate(`/menu/${data.result.slug}?mode#edit`);
        } catch (err) {
            console.error("Login error:", err);
            setErrorMsg("Network error while logging in.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-white text-black flex items-center justify-center px-4">
            <form onSubmit={handleLogin}
                className="flex flex-col gap-3 w-full max-w-sm p-6 bg-white border border-black rounded-xl"
            >
                <h2 className="text-lg font-bold text-black mb-1">Admin Login</h2>
                {errorMsg && (
                    <p className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold">
                        {errorMsg}
                    </p>
                )}

                <input type="text" name="username" placeholder="Username" required className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                    value={username} onChange={(e) => setUsername(e.target.value)}
                />
                <input type="password" name="password" placeholder="Password" required className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                    value={password} onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit" disabled={isSubmitting} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg text-sm font-semibold transition-colors mt-2 cursor-pointer">
                    {isSubmitting ? "Logging in..." : "Login"}
                </button>
            </form>
        </div>
    );
};

export default Login;