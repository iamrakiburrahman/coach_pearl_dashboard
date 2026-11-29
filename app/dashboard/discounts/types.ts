export type DiscountType = "AMOUNT" | "PERCENTAGE" | "FREE";

export interface ApplicablePlan {
  id: string;
  name: string;
  price: string | number;
  type?: string;
  billing_cycle?: string;
  discounted_price?: string;
  discount_amount?: string;
}

export interface AssignedUser {
  id: string;
  email: string;
  role: string;
  full_name?: string | null;
}

export interface Discount {
  id: string;
  name: string;
  code: string;
  discount_type: DiscountType;
  discount_value: string;
  applicable_plans: ApplicablePlan[];
  applicable_plans_count: number;
  assigned_users: AssignedUser[];
  assigned_users_count: number;
  start_date: string | null;
  end_date: string | null;
  max_uses: number | null;
  max_uses_per_user: number | null;
  used_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DiscountsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Discount[];
}

export interface CreateDiscountPayload {
  name: string;
  code: string;
  discount_type: DiscountType;
  discount_value: string;
  applicable_plan_ids: string[];
  assigned_user_ids?: string[];
  start_date?: string | null;
  end_date?: string | null;
  max_uses?: number | null;
  max_uses_per_user?: number | null;
  is_active?: boolean;
}

export type UpdateDiscountPayload = Partial<CreateDiscountPayload>;

export interface FetchDiscountsParams {
  page?: number;
  page_size?: number;
  search?: string;
  is_active?: boolean;
  discount_type?: DiscountType;
}

export interface DiscountCheckPayload {
  plan_id: string;
  discount_code?: string;
}

export interface DiscountCheckResult {
  has_discount: boolean;
  plan_id: string;
  plan_name: string;
  original_price: string;
  discount_amount: string;
  final_price: string;
  is_free: boolean;
  discount: {
    id: string;
    name: string;
    code: string;
    discount_type: DiscountType;
    discount_value: string;
  } | null;
}

export interface SubscriptionCheckoutPayload {
  plan_id: string;
  discount_code?: string;
}

export interface SubscriptionCheckoutResult {
  subscription_id: string;
  plan_id: string;
  plan_name: string;
  original_amount: string;
  discount_amount: string;
  final_amount: string;
  amount: string;
  currency: string;
  transaction_id: string;
  payment_status: "PENDING" | "ACTIVE" | string;
  payment_link: string | null;
  is_free: boolean;
}

export interface FinancePlan {
  id: string;
  name: string;
  price: string;
  discounted_price?: string;
  discount_amount?: string;
  type: string;
  billing_cycle: string;
}
