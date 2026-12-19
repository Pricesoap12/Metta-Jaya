import { createContext, useContext, useState, useCallback } from 'react';

const SESSION_KEY  = 'pmvmj-pengurus-session';
const REQUESTS_KEY = 'pmvmj-member-requests';

// Placeholder lokal sampai terhubung ke database / backend baru
const LOCAL_PENGURUS_ACCOUNTS = [
  {
    id:       1,
    username: 'ketua.umum',
    password: 'pmvmj@ketua2025',
    name:     'Ketua Umum PMVMJ',
    role:     'ketua_umum',
    avatar:   'KU',
    status:   'active',
  },
  {
    id:       2,
    username: 'sekretaris',
    password: 'pmvmj@sekretaris2025',
    name:     'Sekretaris PMVMJ',
    role:     'sekretaris',
    avatar:   'SK',
    status:   'active',
  },
];

function loadRequests() {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRequests(list) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(list));
}

const PengurusAuthContext = createContext(null);

export function PengurusAuthProvider({ children }) {
  const [pengurus, setPengurus] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback(async (username, password) => {
    const cleanUser = username.trim().toLowerCase();
    const account = LOCAL_PENGURUS_ACCOUNTS.find(
      (a) => a.username === cleanUser && a.password === password
    );

    if (!account) {
      return { success: false, message: 'Username atau password salah.' };
    }
    if (account.status === 'inactive') {
      return { success: false, message: 'Akun pengurus ini tidak aktif.' };
    }

    const session = {
      id:      account.id,
      name:    account.name,
      role:    account.role,
      avatar:  account.avatar,
      loginAt: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setPengurus(session);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setPengurus(null);
  }, []);

  const isKetua      = pengurus?.role === 'ketua_umum';
  const isSekretaris = pengurus?.role === 'sekretaris';

  const submitRequest = useCallback(async (req) => {
    const list = loadRequests();
    const id = Math.max(0, ...list.map((r) => Number(r.id) || 0)) + 1;
    const item = {
      id,
      type:        req.type,
      memberData:  req.memberData  ?? null,
      memberId:    req.memberId    ?? null,
      memberName:  req.memberName  ?? '',
      reason:      req.reason      ?? '',
      status:      'pending',
      submittedBy: 'sekretaris',
      submittedAt: new Date().toISOString(),
      reviewedAt:  null,
      reviewNote:  '',
    };
    saveRequests([item, ...list]);
    return { success: true, id };
  }, []);

  const getRequests = useCallback(async () => {
    return loadRequests();
  }, []);

  const approveRequest = useCallback(async (id) => {
    const list = loadRequests();
    let updatedItem = null;
    const next = list.map((r) => {
      if (r.id !== id) return r;
      updatedItem = { ...r, status: 'approved', reviewedAt: new Date().toISOString() };
      return updatedItem;
    });
    if (!updatedItem) {
      return { success: false, message: 'Permohonan tidak ditemukan.' };
    }
    saveRequests(next);
    return { success: true, request: updatedItem };
  }, []);

  const rejectRequest = useCallback(async (id, note = '') => {
    const list = loadRequests();
    const next = list.map((r) => (
      r.id === id
        ? { ...r, status: 'rejected', reviewedAt: new Date().toISOString(), reviewNote: note }
        : r
    ));
    saveRequests(next);
    return { success: true };
  }, []);

  return (
    <PengurusAuthContext.Provider value={{
      pengurus,
      isAuthenticated: !!pengurus,
      isKetua,
      isSekretaris,
      login,
      logout,
      submitRequest,
      getRequests,
      approveRequest,
      rejectRequest,
    }}>
      {children}
    </PengurusAuthContext.Provider>
  );
}

export function usePengurusAuth() {
  const ctx = useContext(PengurusAuthContext);
  if (!ctx) throw new Error('usePengurusAuth must be used within PengurusAuthProvider');
  return ctx;
}
