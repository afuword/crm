import { useState, useEffect, useCallback } from 'react';
import type { Customer, CustomerFormData } from '../types';
import * as db from '../db';

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    const data = await db.getAllCustomers();
    setCustomers(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      loadCustomers();
      return;
    }
    setLoading(true);
    const data = await db.searchCustomers(query);
    setCustomers(data);
    setLoading(false);
  }, [loadCustomers]);

  const filterByStage = useCallback(async (stage: string) => {
    setLoading(true);
    const data = await db.getCustomersByStage(stage);
    setCustomers(data);
    setLoading(false);
  }, []);

  const add = useCallback(async (data: CustomerFormData) => {
    const id = await db.addCustomer(data);
    await loadCustomers();
    return id;
  }, [loadCustomers]);

  const update = useCallback(async (id: string, data: Partial<Customer>) => {
    await db.updateCustomer(id, data);
    await loadCustomers();
  }, [loadCustomers]);

  const remove = useCallback(async (id: string) => {
    await db.deleteCustomer(id);
    await loadCustomers();
  }, [loadCustomers]);

  return { customers, loading, loadCustomers, search, filterByStage, add, update, remove };
}
