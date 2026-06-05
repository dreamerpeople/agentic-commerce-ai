import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AgentResponse, ChartType, ChatMessage } from "../types";

interface AiState {
  prompt: string;
  isLoading: boolean;
  chatHistory: ChatMessage[];
  chartType: ChartType;
  chartData: AgentResponse["chartData"] | null;
  tableData: any[];
  activeTab: string;
  setPrompt: (value: string) => void;
  setLoading: (value: boolean) => void;
  addMessage: (message: ChatMessage) => void;
  setChatHistory: (messages: ChatMessage[]) => void;
  clearHistory: () => void;
  setChartType: (type: ChartType) => void;
  setChartData: (chartData: AgentResponse["chartData"] | null) => void;
  setTableData: (data: any[]) => void;
  setActiveTab: (tab: string) => void;
  clearCurrentData: () => void;
}

export const useAiStore = create<AiState>()(
  persist(
    (set) => ({
      prompt: "",
      isLoading: false,
      chatHistory: [],
      chartType: "bar",
      chartData: null,
      tableData: [],
      activeTab: "table",
      setPrompt: (value) => set({ prompt: value }),
      setLoading: (value) => set({ isLoading: value }),
      addMessage: (message) =>
        set((state) => ({ chatHistory: [...state.chatHistory, message] })),
      setChatHistory: (messages) => set({ chatHistory: messages }),
      clearHistory: () => {
        set({ chatHistory: [], chartData: null, tableData: [], activeTab: "table" });
        localStorage.removeItem("sq-session-state"); // Clear persistence too
      },
      setChartType: (type) => set({ chartType: type }),
      setChartData: (chartData) => set({ chartData }),
      setTableData: (data) => set({ tableData: data }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      clearCurrentData: () => set({ chartData: null, tableData: [] }),
    }),
    {
      name: "sq-session-state",
      partialize: (state) => ({
        chatHistory: state.chatHistory,
        chartType: state.chartType,
        chartData: state.chartData,
        tableData: state.tableData,
        activeTab: state.activeTab,
      }),
    }
  )
);
