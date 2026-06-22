import { useState, useEffect, useCallback } from 'react';
import type { FollowUp, FollowUpFormData } from '../types';
import * as db from '../db';

export function useFollowUps(customerId?: string) {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    if (customerId) {
      const data = await db.getFollowUpsByCustomer(customerId);
      setFollowUps(data);
    } else {
      const data = await db.getRecentFollowUps();
      setFollowUps(data);
    }
    setLoading(false);
  }, [customerId]);

  useEffect(() => {
    load();
  }, [load]);

  const add = useCallback(async (data: FollowUpFormData) => {
    const id = await db.addFollowUp(data);
    await load();
    return id;
  }, [load]);

  const remove = useCallback(async (id: string) => {
    await db.deleteFollowUp(id);
    await load();
  }, [load]);

  return { followUps, loading, load, add, remove };
}
