export interface Product {
  id: string;
  name: string;
  sku?: string;
  category: string;
  quantity: number;
  min_quantity: number;
  unit?: string;
  price?: number;
  location?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export type MovementType = 'IN' | 'OUT' | 'ADJUST';

export interface InventoryLog {
  id: string;
  product_id: string;
  product_name: string;
  type: MovementType;
  quantity_changed: number;
  previous_quantity: number;
  new_quantity: number;
  reason?: string;
  created_at: string;
}

export interface CategorySummary {
  name: string;
  count: number;
  totalQuantity: number;
}

export type StockStatus = 'all' | 'critical' | 'low' | 'normal' | 'out_of_stock';

export interface FilterState {
  search: string;
  category: string;
  status: StockStatus;
  sortBy: 'name' | 'quantity' | 'min_quantity' | 'updated_at' | 'price';
  sortOrder: 'asc' | 'desc';
}
