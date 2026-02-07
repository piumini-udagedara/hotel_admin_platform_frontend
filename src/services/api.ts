import type {
  LoginResponse,
  Hotel,
  HotelCreate,
  HotelUpdate,
  RoomType,
  RoomTypeCreate,
  RoomTypeUpdate,
  RoomTypeDetail,
  RateAdjustment,
  RateAdjustmentCreate,
} from "../types";

const API_BASE_URL = "http://localhost:8000";

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  getToken(): string | null {
    return localStorage.getItem("access_token");
  }

  setToken(token: string): void {
    localStorage.setItem("access_token", token);
  }

  clearToken(): void {
    localStorage.removeItem("access_token");
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, config);

    if (response.status === 401 || response.status === 403) {
      this.clearToken();
      window.location.href = "/login";
      throw new Error("Unauthorized");
    }

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ detail: "An error occurred" }));
      throw new Error(error.detail || "An error occurred");
    }

    if (response.status === 204) {
      return null as T;
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    this.setToken(response.access_token);
    return response;
  }

  // Hotels
  async getHotels(): Promise<Hotel[]> {
    return this.request<Hotel[]>("/hotels");
  }

  async getHotel(id: number): Promise<Hotel> {
    return this.request<Hotel>(`/hotels/${id}`);
  }

  async createHotel(data: HotelCreate): Promise<Hotel> {
    return this.request<Hotel>("/hotels", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateHotel(id: number, data: HotelUpdate): Promise<Hotel> {
    return this.request<Hotel>(`/hotels/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteHotel(id: number): Promise<void> {
    return this.request<void>(`/hotels/${id}`, {
      method: "DELETE",
    });
  }

  // Room Types
  async getRoomTypes(hotelId?: number): Promise<RoomType[]> {
    const params = hotelId ? `?hotel_id=${hotelId}` : "";
    return this.request<RoomType[]>(`/room-types${params}`);
  }

  async getRoomType(id: number): Promise<RoomTypeDetail> {
    return this.request<RoomTypeDetail>(`/room-types/${id}`);
  }

  async createRoomType(data: RoomTypeCreate): Promise<RoomType> {
    return this.request<RoomType>("/room-types", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateRoomType(id: number, data: RoomTypeUpdate): Promise<RoomType> {
    return this.request<RoomType>(`/room-types/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteRoomType(id: number): Promise<void> {
    return this.request<void>(`/room-types/${id}`, {
      method: "DELETE",
    });
  }

  // Rate Adjustments
  async getRateAdjustments(roomTypeId: number): Promise<RateAdjustment[]> {
    return this.request<RateAdjustment[]>(
      `/room-types/${roomTypeId}/adjustments`,
    );
  }

  async createRateAdjustment(
    roomTypeId: number,
    data: RateAdjustmentCreate,
  ): Promise<RateAdjustment> {
    return this.request<RateAdjustment>(
      `/room-types/${roomTypeId}/adjustments`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  }
}

export default new ApiService();
