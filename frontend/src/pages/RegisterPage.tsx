import { useState, type FormEvent } from "react";
import { ArrowRight, Lock, Mail, Sparkles, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../app/AuthContext";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import type { LearningLevel } from "../services/authService";

export function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [learningLevel, setLearningLevel] = useState<LearningLevel>("Intermediate");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { registerWithApi } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !username.trim() || !email.trim() || password.length < 6) {
      setError("Complete all fields and use a password of at least 6 characters.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await registerWithApi({ fullName, username, email, password, learningLevel });
      navigate("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Ensure the database is connected."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-blackbox-bg bg-grid-pattern bg-grid-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blackbox-blue to-blackbox-violet shadow-glow-blue">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-wider text-white">BLACKBOX</span>
          </Link>
          <div className="mt-3 flex justify-center">
            <Badge tone="blue">Student Registration · PostgreSQL Persistence</Badge>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <h1 className="text-xl font-bold text-white">Create your student profile</h1>
          <p className="mt-1 text-sm text-slate-400">
            Personalize your experiential learning level across all five modules.
          </p>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Full Name</label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-blackbox-border bg-blackbox-bg py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blackbox-blue"
                    placeholder="Abhinav"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-blackbox-border bg-blackbox-bg px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blackbox-blue"
                  placeholder="captainlevi12"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Email</label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-blackbox-border bg-blackbox-bg py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blackbox-blue"
                  placeholder="you@university.edu"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Preferred Difficulty Level
              </label>
              <select
                value={learningLevel}
                onChange={(e) => setLearningLevel(e.target.value as LearningLevel)}
                className="mt-1.5 w-full rounded-xl border border-blackbox-border bg-blackbox-bg px-3 py-2.5 text-sm text-white outline-none focus:border-blackbox-blue"
              >
                <option value="Beginner">Beginner — Guided explanations</option>
                <option value="Intermediate">Intermediate — Balanced hints</option>
                <option value="Advanced">Advanced — Minimal scaffolding</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Password</label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-blackbox-border bg-blackbox-bg py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blackbox-blue"
                  placeholder="Minimum 6 characters"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? "Creating account..." : "Create Account & Enter Dashboard"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-400">
            Already registered?{" "}
            <Link to="/login" className="font-medium text-blackbox-blue hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
