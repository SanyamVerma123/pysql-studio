export const APP_NAME = "PySQL Studio";
export const APP_TAGLINE = "Class 12 Python & MySQL Web IDE";

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const custom = localStorage.getItem("pysql_api_url");
    if (custom) return custom.replace(/\/$/, "");
  }
  return (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
}
