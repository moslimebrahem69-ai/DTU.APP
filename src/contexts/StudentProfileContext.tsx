import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  clearProfile,
  loadProfile,
  saveProfile,
  type StudentProfile,
} from '../lib/studentProfile';

interface StudentProfileValue {
  profile: StudentProfile | null;
  save: (profile: StudentProfile) => void;
  reset: () => void;
}

const StudentProfileContext = createContext<StudentProfileValue | null>(null);

export function StudentProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile | null>(() => loadProfile());

  const save = useCallback((next: StudentProfile) => {
    setProfile(saveProfile(next));
  }, []);

  const reset = useCallback(() => {
    clearProfile();
    setProfile(null);
  }, []);

  const value = useMemo(() => ({ profile, save, reset }), [profile, save, reset]);

  return <StudentProfileContext.Provider value={value}>{children}</StudentProfileContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStudentProfile(): StudentProfileValue {
  const value = useContext(StudentProfileContext);
  if (!value) throw new Error('useStudentProfile must be used inside StudentProfileProvider');
  return value;
}
