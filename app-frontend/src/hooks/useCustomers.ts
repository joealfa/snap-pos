import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiV1 } from '../api/apiClientFactory';
import type { CustomerDto, CreateCustomerDto, UpdateCustomerDto } from '../api/v1/models';

export function useCustomers() {
  return useQuery<CustomerDto[]>({
    queryKey: ['customers'],
    queryFn: async () => {
      const response = await apiV1.api.v1.customers.get();
      return response ?? [];
    },
  });
}

export function useCustomer(id: string) {
  return useQuery<CustomerDto | undefined>({
    queryKey: ['customer', id],
    queryFn: async () => {
      const response = await apiV1.api.v1.customers.byId(id).get();
      return response ?? undefined;
    },
    enabled: !!id,
  });
}

export function useSearchCustomers(searchTerm: string) {
  return useQuery<CustomerDto[]>({
    queryKey: ['customers', 'search', searchTerm],
    queryFn: async () => {
      const response = await apiV1.api.v1.customers.search.get({
        queryParameters: { term: searchTerm },
      });
      return (response as CustomerDto[]) || [];
    },
    enabled: searchTerm.length > 0,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCustomerDto) => {
      const response = await apiV1.api.v1.customers.post(data);
      return response;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateCustomerDto }) => {
      const response = await apiV1.api.v1.customers.byId(id).put(data);
      return response;
    },
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
      void queryClient.invalidateQueries({ queryKey: ['customer', variables.id] });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiV1.api.v1.customers.byId(id).delete();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}
