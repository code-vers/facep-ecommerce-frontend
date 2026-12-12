import type { BulkImportReferenceData, BulkRowError } from '@/lib/api/product';

const escapeCsvCell = (value: unknown): string => {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const toCsvString = (headers: string[], rows: Array<Record<string, unknown>>): string => {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(','));
  // Prepend UTF-8 BOM so Microsoft Excel opens special characters cleanly
  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
};

const triggerCsvDownload = (filename: string, csvContent: string) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const QUICK_CSV_HEADERS = [
  'name',
  'sku',
  'brand',
  'productType',
  'category',
  'subcategory',
  'condition',
  'thumbnail',
  'previewImages',
  'basePrice',
  'oldPrice',
  'discountType',
  'discountValue',
  'shipsFrom',
  'minDeliveryDays',
  'maxDeliveryDays',
  'shippingFeeType',
  'shippingCost',
  'stockQuantity',
  'stockStatus',
  'hasVariants',
  'variantSku',
  'variantColor',
  'variantSize',
  'variantPrice',
  'variantStock',
  'variantImage',
  'availableColors',
  'tags',
  'specifications',
  'shortDescription',
  'keyFeatures',
  'detailedDescription',
];

export const FULL_CSV_HEADERS = [
  ...QUICK_CSV_HEADERS,
  'previewVideos',
  'variantMaterial',
  'variantStorage',
  'dealBadgeText',
  'dealStartDate',
  'dealEndDate',
  'taxAmount',
  'vatGst',
  'importCharges',
  'handlingFee',
  'shippingZone',
  'courier',
  'deliveryStandard',
  'deliveryCod',
  'deliveryExpress',
  'deliveryReturnPickup',
  'returnPolicy',
  'returnTerms',
  'lowStockAlertQuantity',
  'minOrderQuantity',
  'maxOrderQuantity',
  'inventoryManagedBy',
  'warehouseLocation',
  'isActive',
];

const getSampleCategories = (ref?: BulkImportReferenceData) => {
  const cat1 = ref?.categories?.[0];
  const sub1 = cat1?.subcategories?.[0];
  const cat2 = ref?.categories?.[1] ?? cat1;
  const sub2 = cat2?.subcategories?.[0];

  return {
    cat1Name: cat1?.name || 'Electronics',
    sub1Name: sub1?.name || '',
    cat2Name: cat2?.name || 'Fashion',
    sub2Name: sub2?.name || '',
    zoneName: ref?.shippingZones?.[0]?.zoneName || '',
    courierName: ref?.couriers?.[0]?.name || '',
  };
};

export const downloadProductCsvTemplate = (
  variant: 'quick' | 'full',
  reference?: BulkImportReferenceData,
) => {
  const { cat1Name, sub1Name, cat2Name, sub2Name, zoneName, courierName } =
    getSampleCategories(reference);

  const sampleRows: Array<Record<string, unknown>> = [
    // Sample 1: Single Product with HTTPS images
    {
      name: 'Studio Wireless Headphones',
      sku: 'SAMPLE-AUDIO-001',
      brand: 'AuraSound',
      productType: 'Headphones',
      category: cat1Name,
      subcategory: sub1Name,
      condition: 'NEW',
      thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
      previewImages:
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800 | https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800',
      basePrice: 129.99,
      oldPrice: 159.99,
      discountType: 'FIXED',
      discountValue: 30,
      shipsFrom: 'Newark, NJ',
      minDeliveryDays: 2,
      maxDeliveryDays: 4,
      shippingFeeType: 'FREE',
      shippingCost: '',
      stockQuantity: 40,
      stockStatus: 'AVAILABLE',
      hasVariants: 'FALSE',
      variantSku: '',
      variantColor: '',
      variantSize: '',
      variantPrice: '',
      variantStock: '',
      variantImage: '',
      availableColors: '#111111 | #D4AF37',
      tags: 'wireless, audio, bluetooth',
      specifications: 'Battery Life: 35 Hours | Connectivity: Bluetooth 5.3 | Weight: 245g',
      shortDescription: 'Active noise-cancelling studio headphones with 35-hour battery life.',
      keyFeatures: 'Hybrid Active Noise Cancellation | USB-C Fast Charging | Plush Memory Foam Ear Cushions',
      detailedDescription:
        'Engineered for crisp studio acoustics and all-day wearing comfort during travel or remote work.',
      variantMaterial: '',
      variantStorage: '',
      dealBadgeText: 'Save $30',
      dealStartDate: '',
      dealEndDate: '',
      taxAmount: 0,
      vatGst: 0,
      importCharges: 0,
      handlingFee: 0,
      shippingZone: '',
      courier: '',
      deliveryStandard: 'TRUE',
      deliveryCod: 'FALSE',
      deliveryExpress: 'TRUE',
      deliveryReturnPickup: 'TRUE',
      returnPolicy: '30_days',
      returnTerms: 'Unopened or defective items eligible for 30-day return.',
      lowStockAlertQuantity: 5,
      minOrderQuantity: 1,
      maxOrderQuantity: 10,
      inventoryManagedBy: 'Warehouse Team',
      warehouseLocation: 'East Hub Rack A4',
      isActive: 'TRUE',
    },
    // Sample 2 (Variant Row 1): Multi-variant product grouped by SKU SAMPLE-TSHIRT-002
    {
      name: 'Organic Heavyweight Crewneck Tee',
      sku: 'SAMPLE-TSHIRT-002',
      brand: 'NordicWeave',
      productType: 'Apparel',
      category: cat2Name,
      subcategory: sub2Name,
      condition: 'NEW',
      thumbnail: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
      previewImages: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800',
      basePrice: 29.99,
      oldPrice: '',
      discountType: '',
      discountValue: '',
      shipsFrom: 'Los Angeles, CA',
      minDeliveryDays: 3,
      maxDeliveryDays: 6,
      shippingFeeType: zoneName || courierName ? 'PREDEFINED' : 'STANDARD',
      shippingCost: zoneName || courierName ? '' : 4.99,
      stockQuantity: '', // Auto-computed from variantStock sum (20 + 15 = 35)
      stockStatus: 'AVAILABLE',
      hasVariants: 'TRUE',
      variantSku: 'SAMPLE-TSHIRT-002-BLK-M',
      variantColor: '#000000',
      variantSize: 'M',
      variantPrice: 29.99,
      variantStock: 20,
      variantImage: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800',
      availableColors: '#000000 | #FFFFFF',
      tags: 'cotton, organic, apparel',
      specifications: 'Material: 100% Organic Cotton | GSM: 240g Heavyweight',
      shortDescription: 'Breathable heavyweight cotton t-shirt available in multiple sizes and colors.',
      keyFeatures: 'Pre-shrunk organic cotton | Reinforced collar ribbing | Tagless comfort print',
      detailedDescription: 'Crafted from 240 GSM organic combed cotton for durability and clean drape.',
      variantMaterial: '100% Cotton',
      variantStorage: '',
      dealBadgeText: '',
      dealStartDate: '',
      dealEndDate: '',
      taxAmount: 0,
      vatGst: 0,
      importCharges: 0,
      handlingFee: 0,
      shippingZone: zoneName,
      courier: courierName,
      deliveryStandard: 'TRUE',
      deliveryCod: 'TRUE',
      deliveryExpress: 'FALSE',
      deliveryReturnPickup: 'FALSE',
      returnPolicy: '15_days',
      returnTerms: 'Tags must remain attached for apparel returns.',
      lowStockAlertQuantity: 5,
      minOrderQuantity: 1,
      maxOrderQuantity: 20,
      inventoryManagedBy: 'West Fulfillment',
      warehouseLocation: 'LA Shelf B2',
      isActive: 'TRUE',
    },
    // Sample 2 (Variant Row 2): Repeat parent SKU + provide only variant columns
    {
      sku: 'SAMPLE-TSHIRT-002',
      hasVariants: 'TRUE',
      variantSku: 'SAMPLE-TSHIRT-002-WHT-L',
      variantColor: '#FFFFFF',
      variantSize: 'L',
      variantPrice: 31.99,
      variantStock: 15,
      variantImage: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
      variantMaterial: '100% Cotton',
    },
  ];

  const headers = variant === 'quick' ? QUICK_CSV_HEADERS : FULL_CSV_HEADERS;
  const csv = toCsvString(headers, sampleRows);
  triggerCsvDownload(
    variant === 'quick' ? 'facep-products-quick-template.csv' : 'facep-products-full-template.csv',
    csv,
  );
};

export const downloadFailedRowsCsv = (errors: BulkRowError[]) => {
  if (!errors.length) return;
  const allRows: Array<Record<string, unknown>> = [];
  const headerSet = new Set<string>();

  for (const err of errors) {
    const summaryMsg = err.fieldErrors.map((f) => `[${f.field}] ${f.message}`).join(' ; ');
    for (const raw of err.rawRows) {
      Object.keys(raw).forEach((k) => headerSet.add(k));
      allRows.push({
        ...raw,
        importError: summaryMsg,
      });
    }
  }

  const headers = [...Array.from(headerSet), 'importError'];
  const csv = toCsvString(headers, allRows);
  triggerCsvDownload('facep-failed-product-rows.csv', csv);
};
