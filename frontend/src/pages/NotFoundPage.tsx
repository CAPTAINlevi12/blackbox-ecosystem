import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-blackbox-bg flex flex-col items-center justify-center p-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-blackbox-blue">404</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The route you requested does not exist in BLACKBOX.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/dashboard">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Go to Dashboard
          </Button>
        </Link>
        <Link to="/">
          <Button variant="secondary">Landing Page</Button>
        </Link>
      </div>
    </div>
  );
}
