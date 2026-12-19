import { createContext, useContext, useState, useCallback } from 'react';

const MEMBERS_KEY = 'pmvmj-members';
const SESSION_KEY = 'pmvmj-member-session';

function loadMembers() {
  try {
    const raw = localStorage.getItem(MEMBERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveMembers(list) {
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(list));
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function stripPassword(m) {
  return {
    id:        m.id,
    name:      m.name,
    email:     m.email,
    phone:     m.phone     ?? '',
    birthDate: m.birthDate ?? '',
    gender:    m.gender    ?? '',
    role:      m.role      || 'anggota_pmv',
    status:    m.status    || 'active',
    joinedAt:  m.joinedAt  ?? '',
  };
}

const MemberAuthContext = createContext(null);

export function MemberAuthProvider({ children }) {
  const [member, setMember] = useState(loadSession);

  const login = useCallback(async ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const list = loadMembers();
    const found = list.find(
      (m) => m.email?.toLowerCase() === cleanEmail && m.password === password
    );

    if (!found) {
      return { success: false, message: 'Email atau password salah.' };
    }
    if (found.status === 'inactive') {
      return { success: false, message: 'Akun kamu tidak aktif. Hubungi admin.' };
    }

    const session = {
      ...stripPassword(found),
      loginAt: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setMember(session);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setMember(null);
  }, []);

  const addMemberByAdmin = useCallback(async ({
    name, email, password,
    phone = '', birthDate = '', gender = '',
    role = 'anggota_pmv', status = 'active',
    joinedAt = new Date().toISOString().slice(0, 10),
  }) => {
    if (!password || password.length < 6) {
      return { success: false, message: 'Password minimal 6 karakter.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    const list = loadMembers();
    if (list.some((m) => m.email?.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Email sudah terdaftar.' };
    }

    const id = Math.max(0, ...list.map((m) => Number(m.id) || 0)) + 1;
    const newMember = {
      id,
      name: name.trim(),
      email: cleanEmail,
      password,
      phone,
      birthDate,
      gender,
      role,
      status,
      joinedAt,
      createdAt: new Date().toISOString(),
    };
    saveMembers([newMember, ...list]);
    return { success: true, id };
  }, []);

  const updateMemberByAdmin = useCallback(async (id, patch) => {
    const list = loadMembers();
    const exists = list.some((m) => String(m.id) === String(id));
    if (!exists) {
      return { success: false, message: 'Anggota tidak ditemukan.' };
    }
    const next = list.map((m) => {
      if (String(m.id) !== String(id)) return m;
      const updated = { ...m, ...patch };
      if (!patch.password) updated.password = m.password;
      return updated;
    });
    saveMembers(next);
    return { success: true };
  }, []);

  const removeMemberByAdmin = useCallback(async (id) => {
    const list = loadMembers();
    saveMembers(list.filter((m) => String(m.id) !== String(id)));
    return { success: true };
  }, []);

  const getMembers = useCallback(async () => {
    return loadMembers().map(stripPassword);
  }, []);

  return (
    <MemberAuthContext.Provider value={{
      member,
      isLoggedIn: !!member,
      login,
      logout,
      addMemberByAdmin,
      updateMemberByAdmin,
      removeMemberByAdmin,
      getMembers,
    }}>
      {children}
    </MemberAuthContext.Provider>
  );
}

export function useMemberAuth() {
  const ctx = useContext(MemberAuthContext);
  if (!ctx) throw new Error('useMemberAuth must be used within MemberAuthProvider');
  return ctx;
}
