import { apiClient } from './axios';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface HeroCardCategory {
  id: string;
  name: string;
  imageUrl?: string | null;
  isActive?: boolean;
}

export interface HeroCardSubcategory {
  id: string;
  name: string;
  categoryId: string;
}

export interface HeroCardItem {
  id: string;
  heroCardId: string;
  imageUrl: string;
  subcategoryId: string;
  subcategory: HeroCardSubcategory;
  sortOrder: number;
}

export interface HeroCardItemPayload {
  imageUrl: string;
  subcategoryId: string;
}

export interface HeroCard {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  backgroundColor?: string | null;
  textColor: string;
  categoryId: string;
  category: HeroCardCategory;
  items?: HeroCardItem[];
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHeroCardPayload {
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  backgroundColor?: string | null;
  textColor?: string;
  categoryId: string;
  sortOrder?: number;
  isActive?: boolean;
  items?: HeroCardItemPayload[];
}

export type UpdateHeroCardPayload = Partial<CreateHeroCardPayload> & { id: string };

export const getPublicHeroCards = async (): Promise<HeroCard[]> => {
  const { data } = await apiClient.get<ApiResponse<HeroCard[]>>('/hero-cards');
  return data.data;
};

export const getAdminHeroCards = async (): Promise<HeroCard[]> => {
  const { data } = await apiClient.get<ApiResponse<HeroCard[]>>('/hero-cards/admin');
  return data.data;
};

export const createHeroCard = async (payload: CreateHeroCardPayload): Promise<HeroCard> => {
  const { data } = await apiClient.post<ApiResponse<HeroCard>>('/hero-cards', payload);
  return data.data;
};

export const updateHeroCard = async ({ id, ...payload }: UpdateHeroCardPayload): Promise<HeroCard> => {
  const { data } = await apiClient.patch<ApiResponse<HeroCard>>(`/hero-cards/${id}`, payload);
  return data.data;
};

export interface HeroSectionSettings {
  heroBgColor: string | null;
  heroBgAngle: number;
  topNavColor1: string | null;
  topNavColor2: string | null;
  topNavStartSlot: number;
  topNavSwitchedAt: string;
  subNavColor1: string | null;
  subNavColor2: string | null;
  subNavStartSlot: number;
  subNavSwitchedAt: string;
}

export const deleteHeroCard = async (id: string): Promise<HeroCard> => {
  const { data } = await apiClient.delete<ApiResponse<HeroCard>>(`/hero-cards/${id}`);
  return data.data;
};

export const getHeroSectionSettings = async (): Promise<HeroSectionSettings> => {
  const { data } = await apiClient.get<ApiResponse<HeroSectionSettings>>('/hero-cards/settings');
  return data.data;
};

export const updateHeroSectionSettings = async (
  payload: Partial<HeroSectionSettings>,
): Promise<HeroSectionSettings> => {
  const { data } = await apiClient.patch<ApiResponse<HeroSectionSettings>>(
    '/hero-cards/settings',
    payload,
  );
  return data.data;
};
