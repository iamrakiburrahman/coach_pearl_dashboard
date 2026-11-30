export interface CreditPack {
  id: string;
  slug: string | null;
  name: string;
  credits: number;
  price: string;
  currency: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreditPacksResponse {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: CreditPack[];
}

export interface CreditPackPayload {
  name: string;
  credits: number;
  price: string | number;
  currency?: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface FetchCreditPacksParams {
  page?: number;
  page_size?: number;
  search?: string;
  is_active?: boolean;
}
