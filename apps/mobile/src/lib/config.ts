// EXPO_PUBLIC_* env vars are inlined at build time and safe to read client-side.
// Defaults to the local wrangler dev server for web/simulator development.
// Physical devices need EXPO_PUBLIC_API_URL set to the dev machine's LAN IP
// (e.g. http://192.168.1.23:8788), since "localhost" resolves to the device itself.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8788";
