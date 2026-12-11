export type UserRole = "admin" | "vendor" | "customer";

export type SubscriptionPlan = "free" | "premium";

export type MenuCategory =
  | "classic-pizza"
  | "vegetarian-pizza"
  | "meat-lovers"
  | "specialty-pizza"
  | "sides"
  | "beverages-desserts";

export type MenuStatus = "pending" | "approved" | "rejected" | "inactive";

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type TransactionStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "inactive";

export interface ApiResponse<T = undefined> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: PaginationMeta;
}

export interface MenuItem {
  _id: string;
  vendorId: string;
  itemName: string;
  category: MenuCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: MenuStatus;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  _id: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderVendorInfo {
  _id?: string;
  name?: string;
  image?: string | null;
  businessName?: string;
  email?: string;
}

export interface OrderCustomerInfo {
  _id?: string;
  name?: string;
  email?: string;
  image?: string | null;
}

export interface CustomerOrder extends Order {
  item?: MenuItem;
  vendor?: OrderVendorInfo;
}

export interface VendorOrder extends Order {
  item?: MenuItem;
  customer?: OrderCustomerInfo;
}

export interface Transaction {
  _id: string;
  vendorId: string;
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string | null;
  status: TransactionStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string | null;
  isBlocked?: boolean;
  subscriptionPlan?: SubscriptionPlan;
  createdAt: string;
}

export interface MenuQueryParams {
  search?: string;
  category?: MenuCategory | "";
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface UpdateMenuItemPayload {
  itemName?: string;
  category?: MenuCategory;
  description?: string;
  price?: number;
  location?: string;
  isAvailable?: boolean;
}

export interface CreateOrderPayload {
  itemId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
}

export interface StripeCheckoutData {
  checkoutUrl: string | null;
  sessionId: string;
}
