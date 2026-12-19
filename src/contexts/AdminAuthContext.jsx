import { createContext, useContext, useState, useCallback } from 'react';

const STORAGE_KEY = 'pmvmj-admin-session';

// Placeholder lokal sampai terhubung ke database / backend baru
const LOCAL_ADMIN_ACCOUNTS = [
  {
    id:       1,
    username: 'superadmin',
    password: 'pmvmj@admin2025',
    name:     'Super Admin PMVMJ',
    role:     'superadmin',
    status:   'active',
  },
];

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback(async (username, password) => {
    const cleanUser = username.trim().toLowerCase();
    const account = LOCAL_ADMIN_ACCOUNTS.find(
      (a) => a.username === cleanUser && a.password === password
    );

    if (!account) {
      return { success: false, message: 'Username atau password salah.' };
    }
    if (account.status === 'inactive') {
      return { success: false, message: 'Akun Super Admin dinonaktifkan.' };
    }

    const session = {
      id:      account.id,
      name:    account.name,
      role:    account.role,
      loginAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    setAdmin(session);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, isAuthenticated: !!admin, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
