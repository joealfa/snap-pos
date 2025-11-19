import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiV1 } from '../api/apiClientFactory';
import type { ProductDto, CreateProductDto, UpdateProductDto } from '../api/v1/models';

export function useProducts() {
  return useQuery<ProductDto[]>({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await apiV1.api.v1.products.get();
      return (response as ProductDto[]) || [];
    },
  });
}

export function useProduct(id: string) {
  return useQuery<ProductDto | undefined>({
    queryKey: ['product', id],
    queryFn: async () => {
      const response = await apiV1.api.v1.products.byId(id).get();
      return response;
    },
    enabled: !!id,
  });
}

export function useSearchProducts(searchTerm: string) {
  return useQuery<ProductDto[]>({
    queryKey: ['products', 'search', searchTerm],
    queryFn: async () => {
      const response = await apiV1.api.v1.products.search.get({
        queryParameters: { term: searchTerm },
      });
      return (response as ProductDto[]) || [];
    },
    enabled: searchTerm.length > 0,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProductDto) => {
      const response = await apiV1.api.v1.products.post(data);
      return response as ProductDto;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateProductDto }) => {
      const response = await apiV1.api.v1.products.byId(id).put(data);
      return response as ProductDto;
    },
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['product', variables.id] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiV1.api.v1.products.byId(id).delete();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
