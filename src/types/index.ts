export interface User {
  id: number;
  email: string;
  full_name: string | null;
}

export interface Hotel {
  id: number;
  name: string;
  address: string | null;
  city: string | null;
  country: string | null;
  description: string | null;
  status: string;
}

export interface HotelCreate {
  name: string;
  address?: string;
  city?: string;
  country?: string;
  description?: string;
}

export interface HotelUpdate {
  name?: string;
  address?: string;
  city?: string;
  country?: string;
  description?: string;
  status?: string;
}

export interface RoomType {
  id: number;
  hotel_id: number;
  name: string;
  description: string | null;
  base_rate: number;
  capacity: number;
  effective_rate: number | null;
  current_adjustment: number | null;
}

export interface RoomTypeCreate {
  hotel_id: number;
  name: string;
  description?: string;
  base_rate: number;
  capacity: number;
}

export interface RoomTypeUpdate {
  name?: string;
  description?: string;
  base_rate?: number;
  capacity?: number;
}

export interface RateAdjustment {
  id: number;
  room_type_id: number;
  adjustment_amount: number;
  effective_date: string;
  reason: string | null;
  created_at: string;
}

export interface RateAdjustmentCreate {
  room_type_id: number;
  adjustment_amount: number;
  effective_date: string;
  reason?: string;
}

export interface RoomTypeDetail extends RoomType {
  rate_adjustments: RateAdjustment[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface ApiError {
  detail: string | { msg: string; type: string; loc: string[] }[];
}
