export interface MedusaResponse<T = any> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

export interface MedusaErrorResponse {
  type: string;
  message: string;
  code?: string;
}

export interface MedusaPaginatedResponse<T = any> {
  data: T[];
  count: number;
  offset: number;
  limit: number;
}

// Medusa Store API Response Types
export interface MedusaProduct {
  id: string;
  title: string;
  handle: string;
  description: string;
  variants: MedusaProductVariant[];
  // Add more fields as needed
}

export interface MedusaProductVariant {
  id: string;
  title: string;
  sku: string;
  prices: MedusaPrice[];
}

export interface MedusaPrice {
  id: string;
  currency_code: string;
  amount: number;
}

export interface MedusaCart {
  id: string;
  email: string;
  items: MedusaLineItem[];
  region_id: string;
  total: number;
  subtotal: number;
  tax_total: number;
  discount_total: number;
  shipping_total: number;
}

export interface MedusaLineItem {
  id: string;
  cart_id: string;
  variant_id: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface MedusaCustomer {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  has_account: boolean;
  metadata: Record<string, any>;
}

export interface MedusaOrder {
  id: string;
  status: string;
  fulfillment_status: string;
  payment_status: string;
  items: MedusaLineItem[];
  customer_id: string;
  total: number;
}

export interface StockLocationLevelUpdate {
  inventory_level_id: string;
  inventory_item_id: string;
  location_id: string;
  variant_id: string;
  stocked_quantity: number;
}

export interface GoodsReceiptCreate {
  title: string;
  type: string;
  items: StockLocationLevelUpdate[];
}
