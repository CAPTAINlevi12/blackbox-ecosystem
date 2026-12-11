import { createContext, useContext, useState, type ReactNode } from "react";
import {
  INITIAL_STUDENT_PREVIEW,
  type StudentProfilePreview,
} from "../data/mockStudent";

interface AuthContextValue {
  isAuthenticated: boolean;
  student: StudentProfilePreview;
  signInPreview: (email: string) => void;
  registerPreview: (payload: {
    fullName: string;
    username: string;
    email: string;
    learningLevel: StudentProfilePreview["learningLevel"];
  }) => void;
  updateProfilePreview: (
    updates: Partial<Pick<StudentProfilePreview, "fullName" | "username" | "learningLevel">>
  ) => void;
  signOutPreview: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [student, setStudent] = useState<StudentProfilePreview>(INITIAL_STUDENT_PREVIEW);

  const signInPreview = (email: string) => {
    setStudent((prev) => ({
      ...prev,
      email: email.trim() || prev.email,
      username: email.split("@")[0] || prev.username,
    }));
    setIsAuthenticated(true);
  };

  const registerPreview = (payload: {
    fullName: string;
    username: string;
    email: string;
    learningLevel: StudentProfilePreview["learningLevel"];
  }) => {
    setStudent((prev) => ({
      ...prev,
      fullName: payload.fullName.trim() || prev.fullName,
      username: payload.username.trim() || prev.username,
      email: payload.email.trim() || prev.email,
      learningLevel: payload.learningLevel,
    }));
    setIsAuthenticated(true);
  };

  const updateProfilePreview = (
    updates: Partial<Pick<StudentProfilePreview, "fullName" | "username" | "learningLevel">>
  ) => {
    setStudent((prev) => ({ ...prev, ...updates }));
  };

  const signOutPreview = () => {
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        student,
        signInPreview,
        registerPreview,
        updateProfilePreview,
        signOutPreview,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
