import axios from "axios";

// Requests stay on this app's origin; next.config.ts rewrites /api/v1/* to the Go backend.
export const http = axios.create({
  baseURL: "/api/v1",
});
