import { useState, useEffect, useCallback } from 'react';
import {
  getAdminContact, updateContactRecord, createContactRecord, deleteContactRecord,
  type ContactRecord
} from '../services/adminApi';

export function useAdminContact(type?: 'info' | 'faq') {
  const [records, setRecords]   = useState<ContactRecord[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    getAdminContact(type)
      .then(res => setRecords(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [type]);

  useEffect(() => { load(); }, [load]);

  const update = async (slug: string, data: Partial<ContactRecord>) => {
    await updateContactRecord(slug, data);
    load();
  };

  const create = async (data: Omit<ContactRecord, 'id'>) => {
    await createContactRecord(data);
    load();
  };

  const remove = async (slug: string) => {
    await deleteContactRecord(slug);
    load();
  };

  return { records, loading, error, update, create, remove, reload: load };
}