import axios from "axios";
import { BehaviorSubject } from "rxjs";
import CryptoES from "crypto-es";
import { AgentResponse } from "../types";

const API_BASE = "";
// const API_BASE = "https://smartquerystudiogithubapi.onrender.com";
const TOKEN = atob("");
const requestHash = CryptoES.SHA256("SmartQueryAI-React-App").toString(
  CryptoES.enc.Hex,
);

// Centralized axios instance
const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "x-request-hash": requestHash,
    "x-api-key": "4f9e2b1a8c7d6e5f0a1b2c3d4e5f6a7b",
  },
});

export const authStatus$ = new BehaviorSubject<boolean>(false);

export async function fetchAuthStatus(): Promise<boolean> {
  try {
    const response = await apiClient.get("/auth/user");

    // Axios considers any status in the 2xx range as success
    authStatus$.next(true);
    return true;
  } catch (error) {
    authStatus$.next(false);
    return false;
  }
}

/**
 * Query the AI agent with a prompt and optional recipient emails
 *
 * Response may include email metadata when isMail is true:
 * - If mailStrategy = "DESKTOP": Frontend handles opening mail client with pre-filled data
 * - If mailStrategy = "SERVER": Backend sends email directly
 *
 * @param prompt - The user's query/prompt
 * @param recipientEmails - Optional array of email addresses for report delivery
 * @returns AgentResponse with potential email handling data
 */
export async function queryAgent(
  prompt: string,
  recipientEmails?: string[],
): Promise<AgentResponse> {
  try {
    const response = await apiClient.post("/api/query", {
      prompt,
      recipientEmails,
    });
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        `Error ${error.response?.status || "Unknown"}: ${
          error.response?.statusText || error.message
        }`,
      );
    }
    throw error;
  }
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    authStatus$.next(false);
  }
}

export async function sendMail(data: any): Promise<void> {
  await apiClient.post("/api/send-mail", data);
}

export async function getDashboardSummary(): Promise<any> {
  try {
    const response = await apiClient.get("/api/dashboard-summary");
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        `Error ${error.response?.status || "Unknown"}: ${
          error.response?.statusText || error.message
        }`,
      );
    }
    throw error;
  }
}

export async function getAnalyticsSummary(): Promise<any> {
  try {
    const response = await apiClient.get("/api/analytics-summary");
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        `Error ${error.response?.status || "Unknown"}: ${
          error.response?.statusText || error.message
        }`,
      );
    }
    throw error;
  }
}
