import { apiClient } from './axios';
import type { Category, Subcategory } from './category';

export interface ProductVariant {
  id?: string;
  sku: string;
  image?: string | null;
  color?: string | null;
  size?: string | null;
  material?: string | null;
  storage?: string | null;
  price: number | string;
  stock: number;
}

export interface ProductSpecification {
  id?: string;
  name: string;
  value: string;
}

export interface ProductVendor {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string | null;
  storefront?: {
    id?: string;
    storeName?: string | null;
    storeLogo?: string | null;
    storeBanner?: string | null;
  } | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  vendorId?: string | null;
  vendor?: ProductVendor | null;
  isActive: boolean;
  publishedAt: string;
  isEarlyDeal?: boolean;
  isSpecialProduct?: boolean;
  isHolidayDeal?: boolean;
  isToysAndGames?: boolean;
  isGrocery?: boolean;
  brand?: string | null;
  productType?: string | null;
  shortDescription?: string | null;
  categoryId: string;
  category?: Category | null;
  subcategoryId?: string | null;
  subcategory?: Subcategory | null;
  tags: string[];
  condition: 'NEW' | 'RENEWED' | 'USED';
  availableColors: string[];
  thumbnail: string;
  previewImages: string[];
  previewVideos?: string[];
  hasVariants: boolean;
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  basePrice: number | string;
  oldPrice?: number | string | null;
  discountType?: 'PERCENTAGE' | 'FIXED' | null;
  discountValue?: number | string | null;
  dealBadgeText?: string | null;
  dealStartDate?: string | null;
  dealEndDate?: string | null;
  taxAmount?: number | string | null;
  vatGst?: number | string | null;
  importCharges?: number | string | null;
  handlingFee?: number | string | null;
  shipsFrom: string;
  minDeliveryDays: number;
  maxDeliveryDays: number;
  shippingFeeType: 'FREE' | 'STANDARD' | 'PREDEFINED';
  shippingCost?: number | string | null;
  shippingZoneId?: string | null;
  courierId?: string | null;
  deliveryStandard: boolean;
  deliveryCod: boolean;
  deliveryExpress: boolean;
  deliveryReturnPickup: boolean;
  keyFeatures?: string | null;
  detailedDescription?: string | null;
  returnPolicy?: string | null;
  returnTerms?: string | null;
  stockQuantity: number;
  stockStatus: 'AVAILABLE' | 'OUT_OF_STOCK';
  lowStockAlertQuantity: number;
  minOrderQuantity: number;
  maxOrderQuantity: number;
  inventoryManagedBy?: string | null;
  warehouseLocation?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  searchTerm?: string;
  category?: string;
  categoryId?: string;
  subcategory?: string;
  condition?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  hasDiscount?: boolean;
  inStock?: boolean;
  status?: string;
  sort?: string;
  vendor?: string;
  vendorId?: string;
  vendorEmail?: string;
  isEarlyDeal?: boolean;
  isSpecialProduct?: boolean;
  isHolidayDeal?: boolean;
  isToysAndGames?: boolean;
  isGrocery?: boolean;
}

export interface ProductStats {
  total: number;
  active: number;
  inactive: number;
  inStock: number;
  outOfStock: number;
  lowStock: number;
}

export interface ProductPromotionPayload {
  id: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  dealBadgeText?: string;
  dealStartDate?: string;
  dealEndDate?: string;
}

export interface ProductFacets {
  categories: Array<Category & { _count?: { products: number } }>;
  vendors: Array<{ id: string; name: string; _count: { products: number } }>;
  price: { min: number | string; max: number | string };
  colors: string[];
  conditions: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
}

const buildQuery = (params?: ProductQueryParams) => {
  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== '' && value !== false) query.set(key, String(value));
  });
  return query.toString();
};

const unwrapList = (response: ApiResponse<Product[]>) => ({
  data: response.data,
  meta: response.meta,
});

export const getProducts = async (params?: ProductQueryParams) => {
  const query = buildQuery(params);
  const { data } = await apiClient.get<ApiResponse<Product[]>>(`/products${query ? `?${query}` : ''}`);
  return unwrapList(data);
};

export const getVendorProducts = async (params?: ProductQueryParams) => {
  const query = buildQuery(params);
  const { data } = await apiClient.get<ApiResponse<Product[]>>(
    `/products/vendor/mine${query ? `?${query}` : ''}`,
  );
  return unwrapList(data);
};

export const getAdminProducts = async (params?: ProductQueryParams) => {
  const query = buildQuery(params);
  const { data } = await apiClient.get<ApiResponse<Product[]>>(
    `/products/admin${query ? `?${query}` : ''}`,
  );
  return unwrapList(data);
};

export const getProductBySlug = async (slug: string) => {
  const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${slug}`);
  return data.data;
};

export const getVendorProductById = async (id: string) => {
  const { data } = await apiClient.get<ApiResponse<Product>>(`/products/vendor/${id}`);
  return data.data;
};

export const getRelatedProducts = async (slug: string) => {
  const { data } = await apiClient.get<ApiResponse<Product[]>>(`/products/${slug}/related`);
  return data.data;
};

export const getProductFacets = async () => {
  const { data } = await apiClient.get<ApiResponse<ProductFacets>>('/products/facets');
  return data.data;
};

export const getVendorProductStats = async () => {
  const { data } = await apiClient.get<ApiResponse<ProductStats>>('/products/vendor/stats');
  return data.data;
};

export const createProduct = async (payload: Partial<Product>) => {
  const { data } = await apiClient.post<ApiResponse<Product>>('/products', payload);
  return data.data;
};

export const updateProduct = async ({ id, ...payload }: { id: string } & Partial<Product>) => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/products/${id}`, payload);
  return data.data;
};

export const updateProductStatus = async ({ id, isActive }: { id: string; isActive: boolean }) => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/products/${id}/status`, {
    isActive,
  });
  return data.data;
};

export const updateProductPromotion = async ({ id, ...payload }: ProductPromotionPayload) => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/products/${id}/promotion`, payload);
  return data.data;
};

export const removeProductPromotion = async (id: string) => {
  const { data } = await apiClient.delete<ApiResponse<Product>>(`/products/${id}/promotion`);
  return data.data;
};

export const deleteProduct = async (id: string) => {
  const { data } = await apiClient.delete<ApiResponse<Product>>(`/products/${id}`);
  return data.data;
};

export interface TopCategoryShowcase {
  id: string;
  name: string;
  imageUrl?: string | null;
  _count: { products: number };
  products: Product[];
}

export const getTopCategoriesShowcase = async (): Promise<TopCategoryShowcase[]> => {
  const { data } = await apiClient.get<ApiResponse<TopCategoryShowcase[]>>(
    '/products/top-categories-showcase',
  );
  return data.data;
};

export const updateProductEarlyDeal = async ({
  id,
  isEarlyDeal,
}: {
  id: string;
  isEarlyDeal: boolean;
}): Promise<Product> => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(
    `/products/${id}/early-deal`,
    { isEarlyDeal }
  );
  return data.data;
};

export const batchUpdateEarlyDeals = async ({
  productIds,
  isEarlyDeal,
}: {
  productIds: string[];
  isEarlyDeal: boolean;
}): Promise<{ count: number; isEarlyDeal: boolean }> => {
  const { data } = await apiClient.patch<ApiResponse<{ count: number; isEarlyDeal: boolean }>>(
    '/products/early-deal/batch',
    { productIds, isEarlyDeal }
  );
  return data.data;
};

export const updateProductSpecialStatus = async ({
  id,
  isSpecialProduct,
}: {
  id: string;
  isSpecialProduct: boolean;
}): Promise<Product> => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(
    `/products/${id}/special-product`,
    { isSpecialProduct }
  );
  return data.data;
};

export const batchUpdateSpecialProducts = async ({
  productIds,
  isSpecialProduct,
}: {
  productIds: string[];
  isSpecialProduct: boolean;
}): Promise<{ count: number; isSpecialProduct: boolean }> => {
  const { data } = await apiClient.patch<ApiResponse<{ count: number; isSpecialProduct: boolean }>>(
    '/products/special-product/batch',
    { productIds, isSpecialProduct }
  );
  return data.data;
};

export const updateProductHolidayDealStatus = async ({
  id,
  isHolidayDeal,
}: {
  id: string;
  isHolidayDeal: boolean;
}): Promise<Product> => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(
    `/products/${id}/holiday-deal`,
    { isHolidayDeal }
  );
  return data.data;
};

export const batchUpdateHolidayDeals = async ({
  productIds,
  isHolidayDeal,
}: {
  productIds: string[];
  isHolidayDeal: boolean;
}): Promise<{ count: number; isHolidayDeal: boolean }> => {
  const { data } = await apiClient.patch<ApiResponse<{ count: number; isHolidayDeal: boolean }>>(
    '/products/holiday-deal/batch',
    { productIds, isHolidayDeal }
  );
  return data.data;
};

export const updateProductToysAndGamesStatus = async ({
  id,
  isToysAndGames,
}: {
  id: string;
  isToysAndGames: boolean;
}): Promise<Product> => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(
    `/products/${id}/toys-and-games`,
    { isToysAndGames }
  );
  return data.data;
};

export const batchUpdateToysAndGames = async ({
  productIds,
  isToysAndGames,
}: {
  productIds: string[];
  isToysAndGames: boolean;
}): Promise<{ count: number; isToysAndGames: boolean }> => {
  const { data } = await apiClient.patch<ApiResponse<{ count: number; isToysAndGames: boolean }>>(
    '/products/toys-and-games/batch',
    { productIds, isToysAndGames }
  );
  return data.data;
};

export const updateProductGroceryStatus = async ({
  id,
  isGrocery,
}: {
  id: string;
  isGrocery: boolean;
}): Promise<Product> => {
  const { data } = await apiClient.patch<ApiResponse<Product>>(
    `/products/${id}/grocery`,
    { isGrocery }
  );
  return data.data;
};

export const batchUpdateGroceries = async ({
  productIds,
  isGrocery,
}: {
  productIds: string[];
  isGrocery: boolean;
}): Promise<{ count: number; isGrocery: boolean }> => {
  const { data } = await apiClient.patch<ApiResponse<{ count: number; isGrocery: boolean }>>(
    '/products/grocery/batch',
    { productIds, isGrocery }
  );
  return data.data;
};

// ─────────────────────────────────────────────────────────────────────────────
// Bulk CSV Product Import
// ─────────────────────────────────────────────────────────────────────────────

export interface BulkImportReferenceData {
  categories: Array<{
    id: string;
    name: string;
    subcategories: Array<{ id: string; name: string; categoryId: string }>;
  }>;
  shippingZones: Array<{
    id: string;
    zoneName: string;
    countries: string;
    isFreeShipping: boolean;
  }>;
  couriers: Array<{
    id: string;
    name: string;
    deliveryTime: string;
  }>;
}

export interface BulkFieldError {
  field: string;
  message: string;
}

export interface BulkRowError {
  rowNumbers: number[];
  sku: string;
  name: string;
  fieldErrors: BulkFieldError[];
  rawRows: Array<Record<string, string>>;
}

export interface BulkImportPreviewProduct {
  rowNumbers: number[];
  sku: string;
  name: string;
  categoryName: string;
  subcategoryName?: string;
  thumbnail: string;
  basePrice: number;
  stockQuantity: number;
  hasVariants: boolean;
  variantCount: number;
  shippingFeeType: string;
}

export interface BulkImportPreviewResult {
  summary: {
    totalRows: number;
    totalProducts: number;
    validCount: number;
    errorCount: number;
  };
  validProducts: BulkImportPreviewProduct[];
  errors: BulkRowError[];
}

export interface BulkImportCommitResult {
  summary: {
    totalRows: number;
    totalProducts: number;
    createdCount: number;
    skippedErrorCount: number;
    failedDuringSaveCount: number;
  };
  createdProducts: Array<{
    id: string;
    name: string;
    sku: string;
    slug: string;
    rowNumbers: number[];
  }>;
  errors: BulkRowError[];
}

export interface BulkUploadedImage {
  originalName: string;
  url: string;
}

export const getBulkImportReference = async (): Promise<BulkImportReferenceData> => {
  const { data } = await apiClient.get<ApiResponse<BulkImportReferenceData>>(
    '/products/bulk-import/reference',
  );
  return data.data;
};

export const previewBulkProductCsv = async ({
  file,
  imageMap,
}: {
  file: File;
  imageMap?: Record<string, string>;
}): Promise<BulkImportPreviewResult> => {
  const formData = new FormData();
  formData.append('file', file);
  if (imageMap && Object.keys(imageMap).length > 0) {
    formData.append('imageMap', JSON.stringify(imageMap));
  }
  const { data } = await apiClient.post<ApiResponse<BulkImportPreviewResult>>(
    '/products/bulk-import/preview',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.data;
};

export const commitBulkProductCsv = async ({
  file,
  imageMap,
  skipInvalidRows = true,
}: {
  file: File;
  imageMap?: Record<string, string>;
  skipInvalidRows?: boolean;
}): Promise<BulkImportCommitResult> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('skipInvalidRows', String(skipInvalidRows));
  if (imageMap && Object.keys(imageMap).length > 0) {
    formData.append('imageMap', JSON.stringify(imageMap));
  }
  const { data } = await apiClient.post<ApiResponse<BulkImportCommitResult>>(
    '/products/bulk-import/commit',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.data;
};

export const uploadBulkProductImages = async (files: File[]): Promise<BulkUploadedImage[]> => {
  const formData = new FormData();
  files.forEach((f) => formData.append('files', f));
  const { data } = await apiClient.post<ApiResponse<BulkUploadedImage[]>>(
    '/uploads/bulk-products',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.data;
};
