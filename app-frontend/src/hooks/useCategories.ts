import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiV1 } from '../api/apiClientFactory';
import type { CategoryDto, CreateCategoryDto, UpdateCategoryDto } from '../api/v1/models';

export function useCategories() {
  return useQuery<CategoryDto[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await apiV1.api.v1.categories.get();
      return response ?? [];
    },
  });
}

export function useActiveCategories() {
  return useQuery<CategoryDto[]>({
    queryKey: ['categories', 'active'],
    queryFn: async () => {
      const response = await apiV1.api.v1.categories.active.get();
      return response ?? [];
    },
  });
}

export function useCategory(id: string) {
  return useQuery<CategoryDto | undefined>({
    queryKey: ['category', id],
    queryFn: async () => {
      const response = await apiV1.api.v1.categories.byId(id).get();
      return response ?? undefined;
    },
    enabled: !!id,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCategoryDto) => {
      const response = await apiV1.api.v1.categories.post(data);
      return response;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateCategoryDto }) => {
      const response = await apiV1.api.v1.categories.byId(id).put(data);
      return response;
    },
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['category', variables.id] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiV1.api.v1.categories.byId(id).delete();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
