import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listUsers, setUserStatus } from '../db/repos/users';
import { qk } from './queryKeys';
import { useAuth } from '../auth/AuthContext';
import type { User } from '../db/types';

export function useUsers() {
  return useQuery<User[]>({ queryKey: qk.users, queryFn: listUsers });
}

export function useSetUserStatus() {
  const qc = useQueryClient();
  const { user, deviceName } = useAuth();
  return useMutation({
    mutationFn: (input: { userId: string; status: 'active' | 'disabled' }) =>
      setUserStatus(user as User, deviceName, input.userId, input.status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.users });
      qc.invalidateQueries({ queryKey: qk.auditLog() });
    },
  });
}
