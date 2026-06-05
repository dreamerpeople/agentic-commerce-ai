import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';

export const generateExcelReport = (data: any[], fileName: string = 'report') => {
  if (!data || data.length === 0) return;
  const sheet = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet, "Data");
  XLSX.writeFile(wb, `${fileName}-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`);
};

export const generatePdfReport = (data: any[], title: string = 'Analytics Report') => {
  if (!data || data.length === 0) return;
  
  const doc = new jsPDF() as any;
  const timestamp = dayjs().format('DD MMM YYYY, HH:mm');

  // Header
  doc.setFontSize(20);
  doc.setTextColor(99, 102, 241); // Indigo color
  doc.text('CO-PILOT ANALYTICS', 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(title, 14, 30);
  doc.text(`Generated on: ${timestamp}`, 14, 35);
  
  // Table
  const headers = Object.keys(data[0]);
  const rows = data.map(item => headers.map(header => item[header]));

  doc.autoTable({
    startY: 45,
    head: [headers],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    margin: { top: 45 },
  });

  doc.save(`${title.toLowerCase().replace(/\s+/g, '-')}-${dayjs().format('YYYYMMDD')}.pdf`);
};
