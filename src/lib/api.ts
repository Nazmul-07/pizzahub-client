import { authClient } from "@/lib/auth-client";
import type {
  AdminUser,
  ApiResponse,
  CreateOrderPayload,
  CustomerOrder,
  MenuItem,
  MenuQueryParams,
  MenuStatus,
  Order,
  PaginatedResponse,
  StripeCheckoutData,
  Transaction,
  UpdateMenuItemPayload,
  UserRole,
  VendorOrder,
} from "@/types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  auth?: boolean;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function getBearerToken(): Promise<string> {
  const result = await authClient.token();

  if (result.error || !result.data?.token) {
    throw new ApiError(
      result.error?.message || "Your session has expired. Please sign in again.",
      401,
    );
  }

  return result.data.token;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { auth = false, body, query, headers: customHeaders, ...init } = options;

  const headers = new Headers(customHeaders);

  if (auth) {
    const token = await getBearerToken();
    headers.set("Authorization", `Bearer ${token}`);
  }

  let requestBody: BodyInit | undefined;
  if (body instanceof FormData) {
    requestBody = body;
  } else if (body !== undefined) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    requestBody = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...init,
      headers,
      body: requestBody,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      "Unable to reach the PizzaHub server. Please check your connection and try again.",
      0,
    );
  }

  let parsed: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    parsed = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "");
    parsed = text ? { message: text } : null;
  }

  if (!response.ok) {
    const errorMessage =
      parsed &&
      typeof parsed === "object" &&
      "message" in parsed &&
      typeof parsed.message === "string"
        ? parsed.message
        : getDefaultErrorMessage(response.status);

    throw new ApiError(errorMessage, response.status, parsed);
  }

  return parsed as T;
}

function getDefaultErrorMessage(status: number): string {
  if (status === 401) {
    return "Unauthorized: Please sign in to continue.";
  }
  if (status === 403) {
    return "Forbidden: You do not have permission to perform this action.";
  }
  if (status === 404) {
    return "The requested resource was not found.";
  }
  if (status >= 500) {
    return "A server error occurred. Please try again shortly.";
  }
  return "Request failed. Please try again.";
}

export const api = {
  profile: {
    uploadPhoto: (file: File) => {
      const body = new FormData();
      body.append("image", file);

      return apiRequest<ApiResponse<{ image: string }>>("/api/profile/photo", {
        method: "POST",
        auth: true,
        body,
      });
    },

    removePhoto: () =>
      apiRequest<ApiResponse<{ image: null }>>("/api/profile/photo", {
        method: "DELETE",
        auth: true,
      }),
  },

  menu: {
    list: (params?: MenuQueryParams, options?: { signal?: AbortSignal }) =>
      apiRequest<PaginatedResponse<MenuItem>>("/api/menu-items", {
        signal: options?.signal,
        query: params
          ? {
              search: params.search,
              category: params.category,
              location: params.location,
              minPrice: params.minPrice,
              maxPrice: params.maxPrice,
              sort: params.sort,
              page: params.page,
              limit: params.limit,
            }
          : undefined,
      }),

    getById: (id: string) =>
      apiRequest<ApiResponse<MenuItem>>(`/api/menu-items/${id}`, {
        auth: true,
      }),

    create: (formData: FormData) =>
      apiRequest<ApiResponse<MenuItem>>("/api/menu-items", {
        method: "POST",
        auth: true,
        body: formData,
      }),

    update: (id: string, payload: UpdateMenuItemPayload) =>
      apiRequest<ApiResponse<undefined>>(`/api/menu-items/${id}`, {
        method: "PATCH",
        auth: true,
        body: payload,
      }),

    remove: (id: string) =>
      apiRequest<ApiResponse<undefined>>(`/api/menu-items/${id}`, {
        method: "DELETE",
        auth: true,
      }),
  },

  customer: {
    createOrder: (payload: CreateOrderPayload) =>
      apiRequest<ApiResponse<Order>>("/api/orders", {
        method: "POST",
        auth: true,
        body: payload,
      }),

    listOrders: () =>
      apiRequest<ApiResponse<CustomerOrder[]>>("/api/customer/orders", {
        auth: true,
      }),

    cancelOrder: (id: string) =>
      apiRequest<ApiResponse<undefined>>(`/api/customer/orders/${id}/cancel`, {
        method: "PATCH",
        auth: true,
      }),
  },

  vendor: {
    listMenuItems: () =>
      apiRequest<ApiResponse<MenuItem[]>>("/api/vendor/menu-items", {
        auth: true,
      }),

    listOrders: () =>
      apiRequest<ApiResponse<VendorOrder[]>>("/api/vendor/orders", {
        auth: true,
      }),

    updateOrderStatus: (id: string, status: "accepted" | "rejected") =>
      apiRequest<ApiResponse<undefined>>(`/api/vendor/orders/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: { status },
      }),

    createCheckoutSession: () =>
      apiRequest<ApiResponse<StripeCheckoutData>>(
        "/api/stripe/create-checkout-session",
        {
          method: "POST",
          auth: true,
        },
      ),

    listTransactions: (params?: { page?: number; limit?: number }) =>
      apiRequest<PaginatedResponse<Transaction>>("/api/vendor/transactions", {
        auth: true,
        query: params,
      }),
  },

  admin: {
    listMenuItems: (params?: {
      status?: Extract<MenuStatus, "pending" | "approved" | "rejected">;
      search?: string;
    }) =>
      apiRequest<ApiResponse<MenuItem[]>>("/api/admin/menu-items", {
        auth: true,
        query: params,
      }),

    updateMenuItemStatus: (id: string, status: "approved" | "rejected") =>
      apiRequest<ApiResponse<undefined>>(
        `/api/admin/menu-items/${id}/status`,
        {
          method: "PATCH",
          auth: true,
          body: { status },
        },
      ),

    listUsers: (params?: {
      role?: UserRole;
      search?: string;
      page?: number;
      limit?: number;
    }) =>
      apiRequest<PaginatedResponse<AdminUser>>("/api/admin/users", {
        auth: true,
        query: params,
      }),

    setUserBlocked: (id: string, isBlocked: boolean) =>
      apiRequest<ApiResponse<undefined>>(`/api/admin/users/${id}/block`, {
        method: "PATCH",
        auth: true,
        body: { isBlocked },
      }),

    listTransactions: (params?: {
      status?: string;
      vendorId?: string;
      page?: number;
      limit?: number;
    }) =>
      apiRequest<PaginatedResponse<Transaction>>("/api/admin/transactions", {
        auth: true,
        query: params,
      }),
  },
};
