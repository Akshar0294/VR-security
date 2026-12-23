import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => {
        if (active && res.ok) {
          navigate("/admin", { replace: true });
        }
      })
      .catch(() => {
        // ignore network check error
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setSubmitting(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: controller.signal,
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      navigate("/admin", { replace: true });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Login request timed out. Please try again.");
      } else {
        setError("Unable to reach authentication server. Please try again.");
      }
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-foreground flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background cyber grid and glow matching VRsecurity theme */}
      <div className="absolute inset-0 bg-cyber-grid bg-[length:30px_30px] opacity-20 pointer-events-none"></div>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyber-600/15 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-md bg-[#111111]/95 backdrop-blur-md rounded-xl p-6 sm:p-8 border border-[#262626] shadow-glow">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 mb-4 rounded-full bg-cyber-500/10 border border-cyber-500/25 text-cyber-500">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Admin <span className="text-cyber-500">Portal</span>
          </h1>
          <p className="text-white/60 text-sm mt-1.5">
            VRsecurity Certificate Management
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="username" className="block text-sm font-medium text-white/90">
              Username
            </label>
            <Input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter admin username"
              autoComplete="username"
              className="bg-[#1a1a1a] border border-[#2a2a2a] text-white placeholder:text-white/35 h-11 rounded-md text-base md:text-sm focus:border-cyber-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-white/90">
              Password
            </label>
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter password"
              autoComplete="current-password"
              className="bg-[#1a1a1a] border border-[#2a2a2a] text-white placeholder:text-white/35 h-11 rounded-md text-base md:text-sm focus:border-cyber-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-cyber-400 bg-cyber-950/40 border border-cyber-800/60 rounded-lg p-3 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full h-11 text-sm font-semibold mt-2"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;
