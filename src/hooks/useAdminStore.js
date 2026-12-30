import { useState, useEffect, useCallback } from 'react';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { useMemberAuth }  from '@/contexts/MemberAuthContext';

/**
 * useAdminStore
 *
 * Unified store hook untuk Admin & Pengurus dashboards.
 * Menggabungkan SiteContentContext (Firestore realtime) dan
 * MemberAuthContext (Firebase Auth + Firestore members).
 *
 * Bug Fix #3: UsersPanel tidak lagi fetch duplikat — pakai users.items dari sini.
 */
export function useAdminStore() {
  const content = useSiteContent();
  const {
    getMembersResult,
    subscribeMembers,
    addMemberByAdmin,
    updateMemberByAdmin,
    removeMemberByAdmin,
  } = useMemberAuth();

  const [memberUsers,  setMemberUsers]  = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError,   setUsersError]   = useState('');

  // Realtime sync koleksi members — otomatis terupdate saat dokumen ditambah/diubah/dihapus di Firestore
  useEffect(() => {
    setLoadingUsers(true);
    const unsub = subscribeMembers(
      (list) => {
        setMemberUsers(list);
        setUsersError('');
        setLoadingUsers(false);
      },
      (message) => {
        setMemberUsers([]);
        setUsersError(message);
        setLoadingUsers(false);
      }
    );
    return unsub;
  }, [subscribeMembers]);

  const refreshUsers = useCallback(async () => {
    setLoadingUsers(true);
    const res = await getMembersResult();
    if (res.success) {
      setMemberUsers(res.data);
      setUsersError('');
    } else {
      setMemberUsers([]);
      setUsersError(res.message);
    }
    setLoadingUsers(false);
  }, [getMembersResult]);

  // Wrapper CRUD — onSnapshot otomatis memperbarui daftar setelah mutasi Firestore
  const addUser = useCallback(async (data) => {
    return addMemberByAdmin(data);
  }, [addMemberByAdmin]);

  const updateUser = useCallback(async (uid, patch) => {
    return updateMemberByAdmin(uid, patch);
  }, [updateMemberByAdmin]);

  const removeUser = useCallback(async (uid) => {
    return removeMemberByAdmin(uid);
  }, [removeMemberByAdmin]);

  return {
    loading:        content.loading,
    dbConnected:    content.dbConnected,
    refreshContent: content.refreshContent,
    hero:           content.hero,
    news:           content.news,
    events:         content.events,
    gallery:        content.gallery,
    activities:     content.activities,
    timeline:       content.timeline,
    messages:       content.messages,
    users: {
      items:        memberUsers,
      loading:      loadingUsers,
      error:        usersError,
      refresh:      refreshUsers,
      add:          addUser,
      update:       updateUser,
      remove:       removeUser,
    },
  };
}
