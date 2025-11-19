import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiV1 } from '../api/apiClientFactory';
import type { SaleDto, CreateSaleDto, PagedResultOfSaleDto } from '../api/v1/models';

export function useSales() {
  return useQuery<SaleDto[]>({
    queryKey: ['sales'],
    queryFn: async () => {
      const response = await apiV1.api.v1.sales.get();
      return response ?? [];
    },
  });
}

export function usePagedSales(pageNumber: number = 1, pageSize: number = 10) {
  return useQuery<PagedResultOfSaleDto>({
    queryKey: ['sales', 'paged', pageNumber, pageSize],
    queryFn: async () => {
      const response = await apiV1.api.v1.sales.paged.get({
        queryParameters: {
          pageNumber,
          pageSize,
        },
      });
      return (
        response ?? {
          items: [],
          pageNumber: 1,
          pageSize: 10,
          totalCount: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        }
      );
    },
  });
}

export function useSale(id: string) {
  return useQuery<SaleDto | undefined>({
    queryKey: ['sale', id],
    queryFn: async () => {
      const response = await apiV1.api.v1.sales.byId(id).get();
      return response ?? undefined;
    },
    enabled: !!id,
  });
}

export function useCreateSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateSaleDto) => {
      const response = await apiV1.api.v1.sales.post(data);
      return response as SaleDto;
    },
    onSuccess: () => {
      // Invalidate all sales queries (including paged queries)
      void queryClient.invalidateQueries({
        predicate: (query) => Array.isArray(query.queryKey) && query.queryKey[0] === 'sales',
      });
      void queryClient.invalidateQueries({ queryKey: ['products'] }); // Refresh products for stock updates
    },
  });
}

export function useCompleteSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiV1.api.v1.sales.byId(id).complete.post();
      return response as SaleDto;
    },
    onSuccess: (_, id) => {
      // Invalidate all sales queries (including paged queries)
      void queryClient.invalidateQueries({
        predicate: (query) => Array.isArray(query.queryKey) && query.queryKey[0] === 'sales',
      });
      void queryClient.invalidateQueries({ queryKey: ['sale', id] });
    },
  });
}

export function useCancelSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiV1.api.v1.sales.byId(id).cancel.post();
      return response as SaleDto;
    },
    onSuccess: (_, id) => {
      // Invalidate all sales queries (including paged queries)
      void queryClient.invalidateQueries({
        predicate: (query) => Array.isArray(query.queryKey) && query.queryKey[0] === 'sales',
      });
      void queryClient.invalidateQueries({ queryKey: ['sale', id] });
      void queryClient.invalidateQueries({ queryKey: ['products'] }); // Refresh products for stock updates
    },
  });
}
