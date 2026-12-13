import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createHeroCard,
  deleteHeroCard,
  getAdminHeroCards,
  getHeroSectionSettings,
  getPublicHeroCards,
  updateHeroCard,
  updateHeroSectionSettings,
} from '@/lib/api/heroCard';
import { useAuth } from '@/contexts/AuthContext';

export const usePublicHeroCards = () =>
  useQuery({
    queryKey: ['hero-cards', 'public'],
    queryFn: getPublicHeroCards,
  });

export const useAdminHeroCards = () => {
  const { session } = useAuth();
  const isAdmin = session?.user?.role === 'ADMIN';

  return useQuery({
    queryKey: ['hero-cards', 'admin'],
    queryFn: getAdminHeroCards,
    enabled: Boolean(session?.user?.id && isAdmin),
  });
};

export const useCreateHeroCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createHeroCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero-cards'] });
    },
  });
};

export const useUpdateHeroCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateHeroCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero-cards'] });
    },
  });
};

export const useDeleteHeroCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteHeroCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero-cards'] });
    },
  });
};

export const useHeroSectionSettings = () =>
  useQuery({
    queryKey: ['hero-cards', 'settings'],
    queryFn: getHeroSectionSettings,
  });

export const useUpdateHeroSectionSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateHeroSectionSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero-cards', 'settings'] });
    },
  });
};
