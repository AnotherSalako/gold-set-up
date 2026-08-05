import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createInventoryItem, findItemById, itemHistory, listInventory, setItemLock } from '../db/repos/inventory';
import { qk } from './queryKeys';
import { useAuth } from '../auth/AuthContext';
import type { InventoryItem, InventoryStatus, InventoryType, User } from '../db/types';

export function useInventory(filters?: { type?: InventoryType; status?: InventoryStatus }) {
  return useQuery<InventoryItem[]>({ queryKey: qk.inventory(filters), queryFn: () => listInventory(filters) });
}

export function useInventoryItem(id: string) {
  return useQuery<InventoryItem | null>({ queryKey: qk.inventoryItem(id), queryFn: () => findItemById(id), enabled: !!id });
}

export function useItemHistory(id: string) {
  return useQuery<Awaited<ReturnType<typeof itemHistory>>>({ queryKey: qk.itemHistory(id), queryFn: () => itemHistory(id), enabled: !!id });
}

export function useCreateInventoryItem() {
  const qc = useQueryClient();
  const { user, deviceName } = useAuth();
  return useMutation({
    mutationFn: (input: Parameters<typeof createInventoryItem>[2]) => createInventoryItem(user as User, deviceName, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory'] });
      qc.invalidateQueries({ queryKey: qk.dashboard });
      qc.invalidateQueries({ queryKey: qk.auditLog() });
    },
  });
}

export function useSetItemLock() {
  const qc = useQueryClient();
  const { user, deviceName } = useAuth();
  return useMutation({
    mutationFn: (input: { itemId: string; locked: boolean }) => setItemLock(user as User, deviceName, input.itemId, input.locked),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['inventory'] });
      qc.invalidateQueries({ queryKey: qk.inventoryItem(vars.itemId) });
      qc.invalidateQueries({ queryKey: qk.auditLog() });
    },
  });
}
