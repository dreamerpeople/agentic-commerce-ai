export type ChartType =
  | "bar"
  | "line"
  | "pie"
  | "donut"
  | "doughnut"
  | "scatter"
  | "area"
  | "stacked-bar"
  | "stacked_bar_vertical"
  | "stacked_bar_horizontal";

export interface AgentResponse {
  type?:
    | "simple_task"
    | "data_search"
    | "data_result"
    | "visualization"
    | "error"
    | "news"
    | "weather"
    | "conversational"
    | "tool_output"
    | "mail"
    | "send-mail"
    | "protected_data";
  result?: string;
  message?: string;
  needsInfo?: boolean;
  data?: any;
  chartType?: ChartType;
  ChartType?: ChartType;
  isShowChart?: boolean;
  IsShowChart?: boolean;
  isReportGenerate?: boolean;
  IsReportGenerate?: boolean;
  chartData?: {
    labels?: string[];
    datasets?: Array<{
      label: string;
      data: Array<number | { x: number; y: number }>;
      backgroundColor?: string;
      borderColor?: string;
    }>;
  };
  chart_data?: {
    labels?: string[];
    values?: number[];
  };
  query?: string;
  isMail?: boolean;
  mailStrategy?: "SERVER" | "DESKTOP";
  recipientEmail?: string[];
  subject?: string;
  body?: string;
  excelFileName?: string;
  attachExcel?: boolean;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  text: string;
  type?: string;
  data?: any;
  chartData?: any;
  chartType?: ChartType;
  timestamp: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
}

export const MOCK_USERS: User[] = [
  { id: 1, name: "Sirajul Islam", email: "sirana53@gmail.com", avatar: "SI" },
  { id: 2, name: "Jane Cooper", email: "jane.c@company.com", avatar: "JC" },
  { id: 3, name: "Robert Fox", email: "robert.f@analytics.com", avatar: "RF" },
  { id: 4, name: "Arlene McCoy", email: "arlene.m@domain.com", avatar: "AM" },
  { id: 5, name: "Support Team", email: "support@smartquery.ai", avatar: "ST" },
];
