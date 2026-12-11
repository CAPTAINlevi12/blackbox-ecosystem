import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function Card({ children, className = "", interactive = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-blackbox-border bg-blackbox-surface/90 backdrop-blur-sm ${
        interactive
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:border-blackbox-blue/50 hover:shadow-glow-blue"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
