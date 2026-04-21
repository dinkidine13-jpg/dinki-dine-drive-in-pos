// Frontend type definitions matching the backend Motoko types
// These correspond to the types defined in src/backend/main.mo

// Actor interface — mirrors backend public methods until bindgen populates backend.d.ts
export interface BackendActor {
  getCategories(): Promise<Category[]>;
  getMenuItems(): Promise<MenuItem[]>;
  getAddons(): Promise<Addon[]>;
  getOrders(): Promise<Order[]>;
  getPaymentSettings(): Promise<[string, string]>;
  setPaymentSettings(phonepe: string, paytm: string): Promise<void>;
  placeOrder(
    mobileNumber: string,
    carModel: string,
    carColour: string,
    carNumber: string,
    items: OrderItem[],
  ): Promise<bigint>;
  appendToOrder(orderId: bigint, items: OrderItem[]): Promise<void>;
  updateOrderStatus(orderId: bigint, status: string): Promise<void>;
  addMenuItem(
    name: string,
    description: string,
    price: number,
    categoryId: bigint,
    available: boolean,
  ): Promise<bigint>;
  updateMenuItem(
    id: bigint,
    name: string,
    description: string,
    price: number,
    categoryId: bigint,
    available: boolean,
  ): Promise<void>;
  deleteMenuItem(id: bigint): Promise<void>;
  addCategory(name: string): Promise<bigint>;
  deleteCategory(id: bigint): Promise<void>;
  addAddon(
    name: string,
    price: number,
    menuItemId: bigint | null,
  ): Promise<bigint>;
  deleteAddon(id: bigint): Promise<void>;
  isCallerAdmin(): Promise<boolean>;
  _initializeAccessControlWithSecret(secret: string): Promise<void>;
}

export interface Category {
  id: bigint;
  name: string;
}

export interface MenuItem {
  id: bigint;
  name: string;
  description: string;
  price: number;
  categoryId: bigint;
  available: boolean;
}

export interface Addon {
  id: bigint;
  name: string;
  price: number;
  menuItemId: bigint | null;
}

export interface OrderItemAddon {
  addonId: bigint;
  name: string;
  price: number;
}

export interface OrderItem {
  menuItemId: bigint;
  name: string;
  price: number;
  quantity: bigint;
  addons: OrderItemAddon[];
}

export interface Order {
  id: bigint;
  mobileNumber: string;
  carModel: string;
  carColour: string;
  carNumber: string;
  items: OrderItem[];
  status: string;
  createdAt: bigint;
  subtotal: number;
  tax: number;
  total: number;
}
