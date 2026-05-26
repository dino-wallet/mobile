import { useState, useCallback } from 'react';
import { fetchPolicies } from '@/services/api';
import { useAppStore, Policy } from '@/store/useAppStore';

export function usePolicies() {
  const { policies, setPolicies } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPolicies();
      setPolicies(data as Policy[]);
    } catch (err) {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [setPolicies]);

  return { policies, loading, error, refresh };
}
