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
  const { getMembers, addMemberByAdmin, updateMemberByAdmin, removeMemberByAdmin } = useMemberAuth();

  const [memberUsers,  setMemberUsers]  = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const refreshUsers = useCallback(async () => {
    setLoadingUsers(true);
    const data = await getMembers();
    setMemberUsers(data);
    setLoadingUsers(false);
  }, [getMembers]);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  // Wrapper CRUD yang auto-refresh setelah mutasi
  const addUser = useCallback(async (data) => {
    const res = await addMemberByAdmin(data);
    if (res?.success) await refreshUsers();
    return res;
  }, [addMemberByAdmin, refreshUsers]);

  const updateUser = useCallback(async (uid, patch) => {
    const res = await updateMemberByAdmin(uid, patch);
    if (res?.success) await refreshUsers();
    return res;
  }, [updateMemberByAdmin, refreshUsers]);

  const removeUser = useCallback(async (uid) => {
    const res = await removeMemberByAdmin(uid);
    if (res?.success) await refreshUsers();
    return res;
  }, [removeMemberByAdmin, refreshUsers]);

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
      refresh:      refreshUsers,
      add:          addUser,
      update:       updateUser,
      remove:       removeUser,
    },
  };
}
