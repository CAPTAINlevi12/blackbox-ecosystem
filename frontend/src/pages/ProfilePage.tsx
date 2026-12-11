import { useEffect, useState, type FormEvent } from "react";
import { Check, Mail, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../app/AuthContext";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import type { LearningLevel } from "../services/authService";

export function ProfilePage() {
  const { student, isLiveSession, updateProfileData } = useAuth();
  const [fullName, setFullName] = useState(student.fullName);
  const [username, setUsername] = useState(student.username);
  const [learningLevel, setLearningLevel] = useState<LearningLevel>(student.learningLevel);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(student.fullName);
    setUsername(student.username);
    setLearningLevel(student.learningLevel);
  }, [student]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateProfileData({
        fullName: fullName.trim() || student.fullName,
        username: username.trim() || student.username,
        learningLevel,
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="blue" className="mb-2">
          Student Identity
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Student Profile
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your display profile and adaptive difficulty preference.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blackbox-blue to-blackbox-violet text-2xl font-bold text-white shadow-glow-violet">
              {student.fullName.slice(0, 2).toUpperCase()}
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">{student.fullName}</h2>
            <p className="text-sm text-slate-400">@{student.username}</p>

            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <Mail className="h-3.5 w-3.5" />
              <span>{student.email}</span>
            </div>

            <div className="mt-4">
              <Badge tone="violet">{student.learningLevel} Track</Badge>
            </div>
          </div>

          <div className="mt-6 border-t border-blackbox-border pt-4 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>
                {isLiveSession ? "Synced with PostgreSQL (JWT)" : "Local UI preview session"}
              </span>
            </div>
            <p className="mt-1 leading-relaxed">
              {isLiveSession
                ? "Updates persist directly via PATCH /api/v1/users/me."
                : "Sign in or register with a live PostgreSQL database to persist edits."}
            </p>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white">Profile Preferences</h2>

          <form onSubmit={(e) => void handleSave(e)} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Full Name</label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-blackbox-border bg-blackbox-bg py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-blackbox-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-blackbox-border bg-blackbox-bg px-3 py-2.5 text-sm text-white outline-none focus:border-blackbox-blue"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Learning Level
              </label>
              <select
                value={learningLevel}
                onChange={(e) => setLearningLevel(e.target.value as LearningLevel)}
                className="mt-1.5 w-full rounded-xl border border-blackbox-border bg-blackbox-bg px-3 py-2.5 text-sm text-white outline-none focus:border-blackbox-blue"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <Check className="h-4 w-4" />
                  Profile updated
                </span>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
