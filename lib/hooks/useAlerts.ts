import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listAlerts, resolveAlert } from '../db/repos/alerts';
import { qk } from './queryKeys';
import type { Alert } from '../db/types';

export function useAlerts(filters?: { resolved?: boolean }) {
  return useQuery<Alert[]>({ queryKey: qk.alerts(filters), queryFn: () => listAlerts(filters) });
}

export function useResolveAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resolveAlert(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alerts'] });
      qc.invalidateQueries({ queryKey: qk.dashboard });
    },
  });
}
