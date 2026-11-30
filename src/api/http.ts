import type { AxiosInstance } from "axios";

// Envía el token en cada petición y, si la sesión venció, vuelve al login.
export const conSesion = (api: AxiosInstance): AxiosInstance => {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  api.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 401 && !window.location.pathname.includes("/login")) {
      ["token", "user", "userId", "userRole"].forEach((k) => localStorage.removeItem(k));
      window.location.href = "/login";
    }
    return Promise.reject(error);
  });

  return api;
};

// Identifica una operación para que un reintento no la ejecute dos veces.
export const nuevaClave = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;

// Mensaje que devolvió el servidor, o uno por defecto.
export const mensajeError = (error: unknown, porDefecto: string): string =>
  (error as { response?: { data?: { error?: string } } })?.response?.data?.error || porDefecto;
