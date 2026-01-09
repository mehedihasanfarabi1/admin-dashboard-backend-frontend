import { UserAPI } from "../api/users";

export function parseJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export function getCurrentUserLocal() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  return parseJwt(token);
}

export async function getCurrentUser() {
  try {
    const res = await UserAPI.me(); 
    return res; 
  } catch (err) {
    console.error("Failed to load current user:", err);
    return null;
  }
}