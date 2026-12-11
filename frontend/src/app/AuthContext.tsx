import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { INITIAL_STUDENT_PREVIEW, type StudentProfilePreview } from "../data/mockStudent";
import { getAuthToken, setAuthToken } from "../services/apiClient";
import {
  fetchCurrentUser,
  loginAccount,
  registerAccount,
  updateProfile,
  type LearningLevel,
} from "../services/authService";

interface AuthContextValue {
  isAuthenticated: boolean;
  isLiveSession: boolean;
  isLoadingAuth: boolean;
  student: StudentProfilePreview;
  loginWithApi: (email: string, password: string) => Promise<void>;
  registerWithApi: (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    learningLevel: LearningLevel;
  }) => Promise<void>;
  updateProfileData: (updates: {
    fullName?: string;
    username?: string;
    learningLevel?: LearningLevel;
  }) => Promise<void>;
  continuePreviewMode: (email?: string) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapApiUser(user: {
  full_name: string;
  username: string;
  email: string;
  learning_level: LearningLevel;
}): StudentProfilePreview {
  return {
    ...INITIAL_STUDENT_PREVIEW,
    fullName: user.full_name,
    username: user.username,
    email: user.email,
    learningLevel: user.learning_level,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isLiveSession, setIsLiveSession] = useState<boolean>(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [student, setStudent] = useState<StudentProfilePreview>(INITIAL_STUDENT_PREVIEW);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setIsLoadingAuth(false);
      return;
    }

    fetchCurrentUser()
      .then((apiUser) => {
        setStudent(mapApiUser(apiUser));
        setIsLiveSession(true);
        setIsAuthenticated(true);
      })
      .catch(() => {
        setAuthToken(null);
        setIsLiveSession(false);
      })
      .finally(() => {
        setIsLoadingAuth(false);
      });
  }, []);

  const loginWithApi = async (email: string, password: string) => {
    const res = await loginAccount({ email, password });
    setAuthToken(res.access_token);
    setStudent(mapApiUser(res.user));
    setIsLiveSession(true);
    setIsAuthenticated(true);
  };

  const registerWithApi = async (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    learningLevel: LearningLevel;
  }) => {
    const res = await registerAccount({
      email: payload.email,
      username: payload.username,
      password: payload.password,
      full_name: payload.fullName,
      learning_level: payload.learningLevel,
    });
    setAuthToken(res.access_token);
    setStudent(mapApiUser(res.user));
    setIsLiveSession(true);
    setIsAuthenticated(true);
  };

  const updateProfileData = async (updates: {
    fullName?: string;
    username?: string;
    learningLevel?: LearningLevel;
  }) => {
    if (isLiveSession) {
      const updated = await updateProfile({
        full_name: updates.fullName,
        username: updates.username,
        learning_level: updates.learningLevel,
      });
      setStudent(mapApiUser(updated));
      return;
    }
    setStudent((prev) => ({ ...prev, ...updates }));
  };

  const continuePreviewMode = (email?: string) => {
    setAuthToken(null);
    setIsLiveSession(false);
    if (email && email.trim()) {
      setStudent((prev) => ({
        ...prev,
        email: email.trim(),
        username: email.split("@")[0] || prev.username,
      }));
    }
    setIsAuthenticated(true);
  };

  const signOut = () => {
    setAuthToken(null);
    setIsLiveSession(false);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLiveSession,
        isLoadingAuth,
        student,
        loginWithApi,
        registerWithApi,
        updateProfileData,
        continuePreviewMode,
        signOut,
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
