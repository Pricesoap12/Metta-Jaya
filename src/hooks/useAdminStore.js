import { useState, useEffect, useCallback } from 'react';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { useMemberAuth }  from '@/contexts/MemberAuthContext';

/**
 * useAdminStore
 *
 * Unified store hook untuk Admin & Pengurus dashboards.
 * Menggabungkan SiteContentContext (Firestore realtime) dan
 * MemberAuthContext (Firebase Auth + Firestore members).
 */
export function useAdminStore() {
  const content = useSiteContent();
  const { getMembers, addMemberByAdmin, updateMemberByAdmin, removeMemberByAdmin } = useMemberAuth();

  const [memberUsers, setMemberUsers] = useState([]);

  const refreshUsers = useCallback(async () => {
    const data = await getMembers();
    setMemberUsers(data);
  }, [getMembers]);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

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
      items:   memberUsers,
      refresh: refreshUsers,
      add:     addMemberByAdmin,
      update:  updateMemberByAdmin,
      remove:  removeMemberByAdmin,
    },
  };
}
