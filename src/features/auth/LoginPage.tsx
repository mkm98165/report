import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { setToken, setUser } from "@/lib/storage";
import { login } from "./api";

import { UserRole } from "@/config/roles";
import {
  OPERATOR_HOME,
  SUPERVISOR_DASHBOARD,
  MANAGER_DASHBOARD,
  ADMIN_HOME,
} from "@/config/routePaths";

import { Lock, User, ArrowRight, Loader2 } from "lucide-react";
import hdLogo from "@/assets/HD-Logo.png";

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await login(username, password);

      if (!response.success) {
        setError(response.message || "Login failed");
        return;
      }

      // Save auth data
      setToken(response.data.access_token, response.data.refresh_token);
      setUser(response.data.user);

      const role = response.data.user.role;

      switch (role) {
        case UserRole.DEO:
        case "OPERATOR":
          navigate(OPERATOR_HOME);
          break;

        case UserRole.SUPERVISOR:
        case "SUPERVISOR":
          navigate(SUPERVISOR_DASHBOARD);
          break;

        case UserRole.MANAGER:
        case "MANAGER":
          navigate(MANAGER_DASHBOARD);
          break;

        case UserRole.ADMIN:
        case "ADMIN":
          navigate(ADMIN_HOME);
          break;

        default:
          navigate(OPERATOR_HOME);
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(
        err?.response?.data?.message || "Invalid username or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden font-sans selection:bg-indigo-500/30">
      {/* Ambient Background */}
      <div className="fixed inset-0 z-[-1] bg-slate-50">
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-brand-green-light/30 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-brand-blue/30 rounded-full blur-[120px] mix-blend-multiply" />
        <div className="absolute top-[40%] left-[40%] w-[500px] h-[500px] bg-brand-green-dark/20 rounded-full blur-[100px] mix-blend-multiply opacity-70" />
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md p-8 md:p-10 mx-4 relative z-10">
        <div className="relative bg-white/20 backdrop-blur-xl border border-white/40 shadow-2xl shadow-brand-green-dark/10 rounded-[2.5rem] p-8 md:p-10 overflow-hidden ring-1 ring-white/60">
          {/* Decorative Top Gradient */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-green-light via-brand-green-dark to-brand-blue" />

          {/* Noise Texture Overlay */}
          <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px] opacity-50 pointer-events-none" />

          {/* Logo & Header */}
          <div className="text-center mb-10 relative z-10">
            <div className="w-full flex justify-center mb-8">
              <img
                src={hdLogo}
                alt="HD Logo"
                className="h-32 w-auto object-contain hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
          

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50/80 border border-rose-100 text-rose-600 text-sm font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2 relative z-10">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                Username
              </label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-green-dark transition-colors" size={20} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-white/40 border border-white/60 rounded-2xl pl-12 pr-4 py-4 text-slate-800 font-bold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green-light/30 focus:bg-white/80 transition-all shadow-sm backdrop-blur-sm"
                  placeholder="Enter your username"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-green-dark transition-colors" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/40 border border-white/60 rounded-2xl pl-12 pr-4 py-4 text-slate-800 font-bold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green-light/30 focus:bg-white/80 transition-all shadow-sm backdrop-blur-sm"
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900/95 hover:bg-slate-800 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-brand-green-dark/20 hover:shadow-brand-green-dark/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 group backdrop-blur-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <p className="text-center text-slate-400 text-xs font-bold mt-8 uppercase tracking-widest opacity-60">
          HD System v2.0
        </p>
      </div>
    </div>
  );
};

export default LoginPage;