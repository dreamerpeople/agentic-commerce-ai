import React, { useState, useMemo, useEffect } from "react";
import { 
  ChevronUp, 
  ChevronDown, 
  Search, 
  Download, 
  ChevronLeft, 
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  Filter,
  RotateCcw,
  X,
  FileSpreadsheet
} from "lucide-react";
import dayjs from "dayjs";
import { cn } from "../lib/utils";

interface DataTableProps {
  data: any[];
  onExport?: (dataToExport?: any[]) => void;
  title?: string;
  pageSize?: number;
}

export const DataTable: React.FC<DataTableProps> = ({ 
  data, 
  onExport, 
  title = "Analysis Dataset",
  pageSize = 10 
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" | null }>({
    key: "",
    direction: null,
  });
  const [selectedRows, setSelectedRows] = useState<Set<any>>(new Set());

  // Reset pagination and filters when data changes
  useEffect(() => {
    setCurrentPage(1);
    setFilters({});
    setSearchTerm("");
    setSelectedRows(new Set());
  }, [data]);

  // Extract columns from the first object in data
  const columns = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data]);

  // Analyze data to determine filter types
  const columnConfigs = useMemo(() => {
    if (data.length === 0) return {};
    
    const configs: Record<string, { type: 'text' | 'select' | 'checkbox' | 'boolean', options?: string[] }> = {};

    columns.forEach(col => {
      const values = data.map(row => row[col]).filter(v => v !== null && v !== undefined);
      const uniqueValues = Array.from(
        new Set(values.map(v => typeof v === 'object' ? JSON.stringify(v) : String(v)))
      ).sort();
      
      const isBoolean = uniqueValues.every(v => v.toLowerCase() === 'true' || v.toLowerCase() === 'false' || v.toLowerCase() === 'yes' || v.toLowerCase() === 'no');

      // If column contains objects/arrays, default to 'text' filter
      const containsObjects = values.some(v => typeof v === 'object');

      if (containsObjects) {
        configs[col] = { type: 'text' };
      } else if (isBoolean) {
        configs[col] = { type: 'boolean' };
      } else if (uniqueValues.length > 1 && uniqueValues.length <= 5) {
        configs[col] = { type: 'checkbox', options: uniqueValues };
      } else if (uniqueValues.length > 5 && uniqueValues.length <= 15) {
        configs[col] = { type: 'select', options: uniqueValues };
      } else {
        configs[col] = { type: 'text' };
      }
    });

    return configs;
  }, [data, columns]);

  // Handle sorting
  const handleSort = (key: string) => {
    let direction: "asc" | "desc" | null = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    } else if (sortConfig.key === key && sortConfig.direction === "desc") {
      direction = null;
    }
    setSortConfig({ key, direction });
  };

  // Update specific filter
  const handleFilterChange = (column: string, value: any) => {
    setFilters(prev => {
      const next = { ...prev };
      if (value === "" || (Array.isArray(value) && value.length === 0) || value === null || value === undefined) {
        delete next[column];
      } else {
        next[column] = value;
      }
      return next;
    });
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters({});
    setSearchTerm("");
    setCurrentPage(1);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRows(new Set(processedData));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (row: any, checked: boolean) => {
    const newSelected = new Set(selectedRows);
    if (checked) {
      newSelected.add(row);
    } else {
      newSelected.delete(row);
    }
    setSelectedRows(newSelected);
  };

  // Helper for recursive search matching
  const matchesSearch = (val: any, search: string): boolean => {
    if (val === null || val === undefined) return false;
    if (typeof val === "object") {
      return Object.values(val).some(childVal => matchesSearch(childVal, search));
    }
    return String(val).toLowerCase().includes(search);
  };

  // Filter and Sort Data
  const processedData = useMemo(() => {
    let filtered = [...data];

    // Global Search
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = filtered.filter((row) =>
        Object.values(row).some((val) => matchesSearch(val, lowerSearch))
      );
    }

    // Column Filters
    Object.entries(filters).forEach(([col, filterVal]) => {
      if (!filterVal) return;
      const config = columnConfigs[col];
      filtered = filtered.filter(row => {
        const cellVal = typeof row[col] === 'object' && row[col] !== null 
          ? JSON.stringify(row[col]).toLowerCase() 
          : String(row[col] ?? "").toLowerCase();
        
        if (config.type === 'text') return cellVal.includes(String(filterVal).toLowerCase());
        if (config.type === 'select') return cellVal === String(filterVal).toLowerCase();
        if (config.type === 'checkbox') return (filterVal as string[]).map(v => v.toLowerCase()).includes(cellVal);
        if (config.type === 'boolean') {
          const bVal = String(filterVal).toLowerCase();
          if (bVal === 'all') return true;
          return cellVal === bVal;
        }
        return true;
      });
    });

    // Sorting
    if (sortConfig.key && sortConfig.direction) {
      filtered.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        
        // If values are objects, sort by their stringified value
        if (typeof aVal === 'object' && aVal !== null) aVal = JSON.stringify(aVal);
        if (typeof bVal === 'object' && bVal !== null) bVal = JSON.stringify(bVal);

        if (aVal === bVal) return 0;
        const result = (aVal ?? '') < (bVal ?? '') ? -1 : 1;
        return sortConfig.direction === "asc" ? result : -result;
      });
    }

    return filtered;
  }, [data, searchTerm, filters, sortConfig, columnConfigs]);

  // Helper to render any cell value beautifully, including objects and arrays
  const renderCellValue = (val: any): React.ReactNode => {
    if (val === null || val === undefined) return "";
    
    if (typeof val === "object") {
      if (Array.isArray(val)) {
        return (
          <div className="flex flex-wrap gap-1">
            {val.map((item, idx) => (
              <span key={idx} className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] text-slate-600 dark:text-slate-400 font-semibold">
                {typeof item === "object" ? JSON.stringify(item) : String(item)}
              </span>
            ))}
          </div>
        );
      }
      
      const entries = Object.entries(val).filter(([_, v]) => v !== null && v !== undefined && typeof v !== "function");
      if (entries.length === 0) return "";
      
      return (
        <div className="flex flex-col gap-0.5 max-w-xs">
          {entries.map(([k, v]) => {
            const displayKey = k.replace(/_/g, ' ');
            const displayVal = typeof v === 'object' ? JSON.stringify(v) : String(v);
            return (
              <div key={k} className="flex items-start gap-1 text-[11px]">
                <span className="font-semibold text-slate-400 dark:text-slate-500 uppercase text-[9px] mt-0.5">{displayKey}:</span>
                <span className="text-slate-700 dark:text-slate-300 break-all">{displayVal}</span>
              </div>
            );
          })}
        </div>
      );
    }

    let displayVal = String(val);
    if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?/.test(val)) {
      const d = dayjs(val);
      if (d.isValid()) displayVal = d.format("DD MMM YYYY");
    }
    return displayVal;
  };

  // Pagination
  const totalPages = Math.ceil(processedData.length / pageSize);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, currentPage, pageSize]);

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
          <FileSpreadsheet size={32} />
        </div>
        <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">No Data Available</h3>
        <p className="text-xs text-slate-500 mt-2">Try asking the AI Co-pilot for a specific dataset.</p>
      </div>
    );
  }

  const renderFilterElement = (col: string) => {
    const config = columnConfigs[col];
    const value = filters[col];

    switch (config.type) {
      case 'boolean':
        return (
          <div className="flex gap-2">
            {['All', 'True', 'False'].map(opt => (
              <label key={opt} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  className="w-3 h-3 text-indigo-600 focus:ring-indigo-500"
                  name={`filter-${col}`}
                  value={opt.toLowerCase()}
                  checked={(value || 'all') === opt.toLowerCase()}
                  onChange={(e) => handleFilterChange(col, e.target.value === 'all' ? null : e.target.value)}
                />
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">{opt}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="flex flex-wrap gap-2">
            {config.options?.map(opt => (
              <label key={opt} className="flex items-center gap-1.5 cursor-pointer bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                <input
                  type="checkbox"
                  className="w-3 h-3 rounded text-indigo-600 focus:ring-indigo-500"
                  checked={(value || []).includes(opt)}
                  onChange={(e) => {
                    const current = value || [];
                    const next = e.target.checked ? [...current, opt] : current.filter((v: string) => v !== opt);
                    handleFilterChange(col, next);
                  }}
                />
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">{opt}</span>
              </label>
            ))}
          </div>
        );

      case 'select':
        return (
          <select 
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            value={value || ""}
            onChange={(e) => handleFilterChange(col, e.target.value)}
          >
            <option value="">All {col}</option>
            {config.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        );

      default:
        return (
          <input
            type="text"
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 placeholder:text-slate-500"
            placeholder={`Filter ${col}...`}
            value={value || ""}
            onChange={(e) => handleFilterChange(col, e.target.value)}
          />
        );
    }
  };

  return (
    <div className="w-full flex flex-col bg-white dark:bg-slate-950 rounded-[32px] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      {/* Toolbar */}
      <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900">
        <div className="space-y-1">
          <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight uppercase">{title}</h3>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">
            {processedData.length} records found
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search data..."
              className="w-full sm:w-64 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button 
            onClick={() => setIsFilterVisible(!isFilterVisible)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border shadow-sm",
              isFilterVisible || Object.keys(filters).length > 0
                ? "bg-indigo-600 border-indigo-600 text-white" 
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            )}
          >
            <Filter size={14} />
            <span>Filters</span>
            {Object.keys(filters).length > 0 && (
              <span className="ml-1 bg-white/20 px-1.5 py-0.5 rounded-full text-[10px]">{Object.keys(filters).length}</span>
            )}
          </button>
          
          {onExport && (
            <button 
              onClick={() => onExport(selectedRows.size > 0 ? Array.from(selectedRows) : processedData)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:opacity-90 transition-all shadow-sm"
            >
              <Download size={14} />
              <span className="hidden lg:inline">Export XLSX</span>
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {isFilterVisible && (
        <div className="p-6 bg-slate-50/50 dark:bg-slate-900/20 border-b border-slate-100 dark:border-slate-900 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Refine Analysis</h4>
            <div className="flex items-center gap-4">
              <button onClick={resetFilters} className="text-[10px] font-bold text-rose-500 hover:underline flex items-center gap-1 uppercase">
                <RotateCcw size={12} /> Reset
              </button>
              <button onClick={() => setIsFilterVisible(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-100">
                <X size={18} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {columns.map(col => (
              <div key={col} className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block">{col}</label>
                {renderFilterElement(col)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scrollable Table Area */}
      <div className="flex-1 overflow-x-auto scrollbar-hide">
        <table className="w-full border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/50">
              <th className="sticky left-0 z-10 px-6 py-4 text-center bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  checked={processedData.length > 0 && selectedRows.size === processedData.length}
                  onChange={handleSelectAll}
                />
              </th>
              {columns.map((col) => (
                <th 
                  key={col} 
                  onClick={() => handleSort(col)}
                  className="px-6 py-4 text-left border-b border-slate-100 dark:border-slate-800 cursor-pointer group hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-2">
                     <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">{col}</span>
                    <span className={cn(
                      "transition-all",
                      sortConfig.key === col ? "text-indigo-500" : "text-slate-300 dark:text-slate-700 opacity-0 group-hover:opacity-100"
                    )}>
                      {sortConfig.key === col && sortConfig.direction === "desc" ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, i) => (
              <tr 
                key={i} 
                className={cn(
                  "group transition-all hover:bg-slate-50/50 dark:hover:bg-slate-900/30 border-b border-slate-100/50 dark:border-slate-900/50 last:border-0",
                  selectedRows.has(row) ? "bg-indigo-50/30 dark:bg-indigo-500/5" : ""
                )}
              >
                <td className="sticky left-0 z-10 px-6 py-4 text-center bg-inherit group-hover:bg-slate-50 dark:group-hover:bg-slate-900 transition-colors">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                    checked={selectedRows.has(row)}
                    onChange={(e) => handleSelectRow(row, e.target.checked)}
                  />
                </td>
                {columns.map((col, j) => {
                  const val = row[col];
                  return (
                    <td key={j} className="px-6 py-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {renderCellValue(val)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-900">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, processedData.length)} <span className="mx-1">of</span> {processedData.length} entries
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <ChevronsLeft size={16} />
            </button>
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <ChevronLeft size={16} />
            </button>
            
            <div className="flex items-center gap-1 mx-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let p = i + 1;
                if (totalPages > 5) {
                  if (currentPage > 3) p = Math.min(totalPages - 2, currentPage - 2) + i;
                  if (p > totalPages) p = totalPages - 4 + i;
                }
                return (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={cn(
                      "w-8 h-8 rounded-xl text-[10px] font-black transition-all",
                      currentPage === p 
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                        : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    {p}
                  </button>
                );
              })}
            </div>

            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <ChevronRight size={16} />
            </button>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
