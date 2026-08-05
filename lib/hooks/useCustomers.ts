import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createCustomer, findCustomerById, listCustomers, transactionsForCustomer } from '../db/repos/customers';
import { qk } from './queryKeys';
import { useAuth } from '../auth/AuthContext';
import type { Customer, User } from '../db/types';

export function useCustomers() {
  return useQuery<Customer[]>({ queryKey: qk.customers, queryFn: listCustomers });
}

export function useCustomer(id: string) {
  return useQuery<Customer | null>({ queryKey: qk.customer(id), queryFn: () => findCustomerById(id), enabled: !!id });
}

export function useCustomerTransactions(id: string) {
  return useQuery<Awaited<ReturnType<typeof transactionsForCustomer>>>({ queryKey: qk.customerTx(id), queryFn: () => transactionsForCustomer(id), enabled: !!id });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  const { user, deviceName } = useAuth();
  return useMutation({
    mutationFn: (input: Parameters<typeof createCustomer>[2]) => createCustomer(user as User, deviceName, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.customers });
      qc.invalidateQueries({ queryKey: qk.auditLog() });
    },
  });
}
