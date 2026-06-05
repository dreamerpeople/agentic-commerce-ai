import React, { useEffect, useState } from "react";
import { Layout } from "../components/layout/Layout";
import { ChatPanel } from "../components/ai/ChatPanel";
import { InsightsPanel } from "../components/ai/InsightsPanel";
import { EnhancedChartRenderer } from "../components/charts/EnhancedChartRenderer";
import { DataTable } from "../components/DataTable";
import { useAiStore } from "../store/useAiStore";
import {
  queryAgent,
  sendMail,
  logout as logoutApi,
  authStatus$,
} from "../services/api";
import {
  BarChart3,
  Table as TableIcon,
  Download,
  Share2,
  Maximize2,
  Minimize2,
  Sparkles,
  Info,
  Mic,
} from "lucide-react";
import { formatChartData } from "../components/ChartRenderer"; // Keep existing formatter for now
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { cn } from "../lib/utils";
import { MOCK_USERS, User } from "../types";
import {
  openDesktopMailClient,
  formatReportBody,
  validateRecipientEmails,
} from "../lib/emailUtils";
export function Dashboard() {
  const {
    prompt,
    setPrompt,
    isLoading,
    setLoading,
    chatHistory,
    addMessage,
    chartType,
    setChartType,
    chartData,
    setChartData,
    tableData,
    setTableData,
    activeTab,
    setActiveTab,
    clearCurrentData,
  } = useAiStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const handleSubmit = async (value: string, recipients: User[] = []) => {
    if (!value.trim() && recipients.length === 0) return;

    addMessage({
      role: "user",
      text: value,
      timestamp: dayjs().format("HH:mm"),
    });

    clearCurrentData();
    setPrompt("");
    setSelectedUsers([]);
    setLoading(true);

    try {
      const recipientEmails = recipients.map((u) => u.email);
      const res = await queryAgent(value, recipientEmails);

      let assistantContent =
        res.message ||
        res.result ||
        (typeof res.data === "string"
          ? res.data
          : "I've processed your request.");
      let responseData: any = res.data || null;
      let assistantChartData: any = null;
      let assistantChartType: any = "bar";

      switch (res.type) {
        case "data_search":
        case "data_result":
        case "tool_output":
          if (res.data && Array.isArray(res.data) && res.data.length > 0) {
            setTableData(res.data);
            setActiveTab("table");
          }
          break;

        case "visualization":
          const cd = formatChartData(res, res.chartType || res.ChartType);
          if (cd) {
            assistantChartData = cd;
            assistantChartType = res.chartType || "bar";
            setChartData(cd);
            setChartType(assistantChartType);
            setActiveTab("chart");
          }
          break;

        case "mail":
        case "send-mail":
          try {
            const mailData =
              res.data ||
              (tableData.length ? { table: tableData } : { prompt: value });
            await sendMail(mailData);
            assistantContent =
              "**Success!** The report has been sent to your email.";
          } catch (err) {
            assistantContent =
              "Failed to send mail. Please check your SMTP settings.";
          }
          break;
      }

      // Handle Desktop Email Strategy
      if (
        res.isMail &&
        res.mailStrategy === "DESKTOP" &&
        res.recipientEmail &&
        res.recipientEmail.length > 0
      ) {
        try {
          const validEmails = validateRecipientEmails(res.recipientEmail);
          console.log("Valid emails for report:", validEmails);

          if (validEmails.length > 0) {
            // Prepare the data for Excel export
            const emailData = Array.isArray(res.data)
              ? res.data
              : tableData.length
                ? tableData
                : [];

            console.log("Email data length:", emailData.length);

            // Generate Excel file
            if (emailData.length > 0) {
              const excelFileName = generateAndDownloadExcel(emailData);
              console.log("Excel file generated:", excelFileName);

              // Format report body for email
              const reportBody = formatReportBody(
                emailData,
                res.subject || "Report",
              );

              console.log("Opening mail client for recipients:", validEmails);

              // Open desktop mail client with pre-filled data
              openDesktopMailClient({
                recipientEmail: validEmails,
                subject: res.subject || `Report: ${value.substring(0, 50)}`,
                body: reportBody,
                attachExcel: true,
                excelFileName: excelFileName,
              });

              assistantContent =
                "**Email Draft Ready!** Your default mail client is opening with the report details. Please attach the generated Excel file and send.";
            } else {
              assistantContent =
                "No data available to generate report. Please request data first.";
            }
          } else {
            assistantContent =
              "No valid email addresses provided for the report.";
          }
        } catch (error: any) {
          console.error("Error opening desktop mail client:", error);
          console.error("Error details:", error.message);
          assistantContent = `Failed to open mail client: ${error.message}`;
        }
      }

      if (res.isShowChart || res.IsShowChart) {
        const cd = formatChartData(res, res.chartType || res.ChartType);
        if (cd) {
          assistantChartData = cd;
          assistantChartType = res.chartType || res.ChartType || "bar";
          setChartData(cd);
          setChartType(assistantChartType);
          setActiveTab("chart");
        }
      }

      addMessage({
        role: "assistant",
        text: assistantContent,
        type: res.type,
        data: responseData,
        chartData: assistantChartData,
        chartType: assistantChartType,
        timestamp: dayjs().format("HH:mm"),
      });

      if (res.isReportGenerate || res.IsReportGenerate) {
        const exportData = Array.isArray(res.data) ? res.data : tableData;
        if (exportData.length) {
          setTimeout(() => exportTable(exportData), 500);
        }
      }
    } catch (error: any) {
      addMessage({
        role: "assistant",
        text: "I encountered an error while processing your request. Please try again.",
        timestamp: dayjs().format("HH:mm"),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const getImportantDisplay = (val: any): string => {
    if (val === null || val === undefined) return "";
    if (typeof val !== "object") return String(val);
    if (Array.isArray(val)) {
      return val
        .map((item) => getImportantDisplay(item))
        .filter(Boolean)
        .join("; ");
    }

    // Prefer common "important" keys when present
    const preferred = [
      "name",
      "title",
      "label",
      "value",
      "id",
      "email",
      "type",
      "amount",
      "description",
    ];
    for (const k of preferred) {
      if (
        k in val &&
        val[k] !== null &&
        val[k] !== undefined &&
        String(val[k]).trim() !== ""
      ) {
        return String(val[k]);
      }
    }

    // Fall back to a short key:value summary (first 3 entries)
    const entries = Object.entries(val).filter(
      ([, v]) => v !== null && v !== undefined,
    );
    if (entries.length === 0) return "";
    return entries
      .slice(0, 3)
      .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)
      .join("; ");
  };

  const prepareExportData = (rows: any[]) => {
    return rows.map((row) => {
      const out: Record<string, any> = {};
      Object.entries(row).forEach(([k, v]) => {
        if (v === null || v === undefined) {
          out[k] = "";
        } else if (typeof v === "object") {
          out[k] = getImportantDisplay(v);
        } else {
          out[k] = v;
        }
      });
      return out;
    });
  };

  const generateAndDownloadExcel = (data: any[] = tableData): string => {
    if (!data.length) return "";

    const prepared = prepareExportData(data);
    const sheet = XLSX.utils.json_to_sheet(prepared);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Data");
    const fileName = `analytics-report-${dayjs().format("YYYY-MM-DD")}.xlsx`;
    XLSX.writeFile(wb, fileName);
    return fileName;
  };

  const exportTable = (data: any[] = tableData) => {
    generateAndDownloadExcel(data);
  };

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setPrompt(transcript);
    };
    recognition.start();
  };

  return (
    <Layout noScroll>
      <div className="flex h-full w-full overflow-hidden bg-white dark:bg-slate-950">
        {/* Left: Chat Panel */}
        <div className="w-[380px] lg:w-[420px] shrink-0 border-r border-slate-200 dark:border-slate-800">
          <ChatPanel
            onSubmit={handleSubmit}
            selectedUsers={selectedUsers}
            setSelectedUsers={setSelectedUsers}
          />
        </div>

        {/* Center: Main Viewport (Chart/Table) */}
        <div
          className={cn(
            "flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 overflow-hidden relative transition-all duration-500",
            isFullscreen
              ? "fixed inset-0 z-[100] bg-white dark:bg-slate-950"
              : "",
          )}
        >
          {/* Viewport Header */}
          <div className="h-14 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 bg-white dark:bg-slate-900 shrink-0 z-20 shadow-sm">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setActiveTab("table")}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                  activeTab === "table"
                    ? "bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm dark:shadow-indigo-500/20"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200",
                )}
              >
                <TableIcon size={14} />
                Data Grid
              </button>
              <button
                onClick={() => setActiveTab("chart")}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                  activeTab === "chart"
                    ? "bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm dark:shadow-indigo-500/20"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200",
                )}
              >
                <BarChart3 size={14} />
                Visualizer
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => exportTable()}
                className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
                title="Download CSV"
              >
                <Download size={18} />
              </button>
              <button
                className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
                title="Share"
              >
                <Share2 size={18} />
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
                title="Fullscreen"
              >
                {isFullscreen ? (
                  <Minimize2 size={18} />
                ) : (
                  <Maximize2 size={18} />
                )}
              </button>
            </div>
          </div>

          {/* Main Content Scrollable Area */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            <div
              className={cn(
                "mx-auto w-full flex flex-col gap-6 transition-all duration-500",
                isFullscreen ? "max-w-7xl px-4" : "max-w-6xl",
              )}
            >
              {activeTab === "chart" ? (
                <div
                  className={cn(
                    "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[32px] p-8 flex items-center justify-center relative group shadow-sm transition-all duration-500",
                    isFullscreen ? "min-h-[700px]" : "min-h-[550px]",
                  )}
                >
                  {chartData ? (
                    <div className="w-full h-full flex flex-col animate-in zoom-in-95 duration-500">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-sm">
                          <BarChart3 size={24} className="text-indigo-500" />
                        </div>
                        <div>
                          <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                            Performance Overview
                          </h2>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                            Last updated: {dayjs().format("HH:mm")}
                          </p>
                        </div>
                      </div>
                      <div className="flex-1">
                        <EnhancedChartRenderer
                          type={chartType}
                          data={chartData}
                          height={isFullscreen ? 600 : 420}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto shadow-2xl">
                        <Sparkles
                          size={32}
                          className="text-indigo-400 animate-pulse"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-slate-800 dark:text-slate-200 font-black tracking-tight">
                          Waiting for Insights
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-500 max-w-[240px] mx-auto leading-relaxed">
                          Analyze your data by asking the AI Co-pilot a question
                          on the left.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className={cn(
                    "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[32px] overflow-hidden animate-in fade-in duration-500 shadow-sm transition-all duration-500",
                    isFullscreen ? "min-h-[700px]" : "min-h-[550px]",
                  )}
                >
                  <DataTable
                    data={tableData}
                    onExport={exportTable}
                    title="Analysis Dataset"
                  />
                </div>
              )}

              {/* Bottom Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-20">
                {[
                  {
                    label: "Avg Sale",
                    value: "$420",
                    trend: "+12%",
                    color: "text-emerald-500",
                    bg: "bg-emerald-500/5",
                    border: "border-emerald-500/10",
                  },
                  {
                    label: "Orders",
                    value: "1,284",
                    trend: "+5%",
                    color: "text-indigo-500",
                    bg: "bg-indigo-500/5",
                    border: "border-indigo-500/10",
                  },
                  {
                    label: "Conversion",
                    value: "3.2%",
                    trend: "-2%",
                    color: "text-rose-500",
                    bg: "bg-rose-500/5",
                    border: "border-rose-500/10",
                  },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:shadow-lg transition-all group shadow-sm"
                  >
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.2em]">
                      {stat.label}
                    </span>
                    <div className="flex items-end justify-between mt-4">
                      <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                        {stat.value}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] font-bold px-2 py-1 rounded-lg",
                          stat.bg,
                          stat.color,
                          stat.border,
                        )}
                      >
                        {stat.trend}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Floating Voice Button */}
          <button
            onClick={startListening}
            className={cn(
              "absolute bottom-8 right-8 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 z-50",
              isListening
                ? "bg-rose-500 animate-pulse scale-110"
                : "bg-indigo-600 hover:bg-indigo-500 hover:scale-110",
            )}
          >
            <Mic size={24} className="text-white" />
            {isListening && (
              <span className="absolute -top-12 right-0 bg-slate-900 text-white text-[10px] px-3 py-1.5 rounded-xl border border-slate-800 whitespace-nowrap shadow-2xl">
                Listening...
              </span>
            )}
          </button>
        </div>

        {/* Right: Insights Panel */}
        <div className="w-[280px] lg:w-[320px] shrink-0 border-l border-slate-200 dark:border-slate-800">
          <InsightsPanel />
        </div>
      </div>
    </Layout>
  );
}
