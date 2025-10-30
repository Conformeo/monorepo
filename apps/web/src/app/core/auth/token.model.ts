export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string;     // "bearer"
  expires_in?: number;     // en secondes (optionnel)
}

export interface Tokens {
  accessToken: string | null;
  refreshToken: string | null;
}
