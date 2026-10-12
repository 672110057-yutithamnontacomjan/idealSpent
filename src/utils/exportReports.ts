import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { WishItem, Transaction, User } from '../types';
import { formatCurrency } from './calculations';

export const exportToExcel = (
  user: User,
  wishItems: WishItem[],
  transactions: Transaction[]
) => {
  const wb = XLSX.utils.book_new();

  // 1. Wishlist Items Sheet
  const wishData = wishItems.map(item => ({
    'ID': item.id,
    'ชื่อเป้าหมาย': item.name,
    'หมวดหมู่': item.category,
    'ราคาเป้าหมาย (บาท)': item.price,
    'เงินที่ออมแล้ว (บาท)': item.savedAmount,
    'คงเหลือ (บาท)': Math.max(item.price - item.savedAmount, 0),
    'ความคืบหน้า (%)': Math.min(Math.round((item.savedAmount / item.price) * 100), 100) + '%',
    'ระดับความสำคัญ': item.priority,
    'วันที่เป้าหมาย': item.targetDate,
    'สถานะ': item.savedAmount >= item.price ? 'สำเร็จแล้ว' : 'กำลังออม',
    'หมายเหตุ': item.notes || '',
  }));
  const wsWish = XLSX.utils.json_to_sheet(wishData);
  XLSX.utils.book_append_sheet(wb, wsWish, 'Wishlist Goals');

  // 2. Transactions Sheet
  const transData = transactions.map(t => ({
    'ID': t.id,
    'วันที่': t.date,
    'ประเภท': t.type === 'income' ? 'รายรับ' : t.type === 'expense' ? 'รายจ่าย' : 'เงินออมเป้าหมาย',
    'หมวดหมู่': t.category,
    'จำนวนเงิน (บาท)': t.amount,
    'บันทึกเพิ่มเติม': t.note || '',
  }));
  const wsTrans = XLSX.utils.json_to_sheet(transData);
  XLSX.utils.book_append_sheet(wb, wsTrans, 'Transactions');

  // 3. User Summary Sheet
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalSaving = transactions.filter(t => t.type === 'saving').reduce((s, t) => s + t.amount, 0);
  const totalSavings = wishItems.reduce((s, i) => s + i.savedAmount, 0);

  const summaryData = [
    { 'รายการ': 'ผู้ใช้งาน', 'ข้อมูล': user.name },
    { 'รายการ': 'อีเมล', 'ข้อมูล': user.email },
    { 'รายการ': 'ยอดเงินคงเหลือ', 'ข้อมูล': totalIncome - totalExpense - totalSaving },
    { 'รายการ': 'รายรับรวม', 'ข้อมูล': totalIncome },
    { 'รายการ': 'รายจ่ายรวม', 'ข้อมูล': totalExpense },
    { 'รายการ': 'เงินออมรวมทุกเป้าหมาย', 'ข้อมูล': totalSavings },
    { 'รายการ': 'จำนวนเป้าหมายทั้งหมด', 'ข้อมูล': wishItems.length },
    { 'รายการ': 'เป้าหมายที่สำเร็จแล้ว', 'ข้อมูล': wishItems.filter(i => i.savedAmount >= i.price).length },
    { 'รายการ': 'วันที่ส่งออกข้อมูล', 'ข้อมูล': new Date().toLocaleDateString('th-TH') },
  ];
  const wsSummary = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary Overview');

  // Write file
  XLSX.writeFile(wb, `WishPlan_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToPDF = (
  user: User,
  wishItems: WishItem[],
  transactions: Transaction[]
) => {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(16, 185, 129); // Emerald #10B981
  doc.rect(0, 0, 210, 25, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('WishPlan - Financial & Goals Report', 14, 16);

  // User Info & Metadata
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`User: ${user.name} (${user.email})`, 14, 34);
  doc.text(`Export Date: ${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')}`, 14, 40);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalSaving = transactions.filter(t => t.type === 'saving').reduce((s, t) => s + t.amount, 0);
  const totalSavings = wishItems.reduce((s, i) => s + i.savedAmount, 0);

  // Summary Metrics Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 46, 182, 22, 2, 2, 'F');
  
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Current Balance', 20, 53);
  doc.text('Total Income', 65, 53);
  doc.text('Total Expense', 110, 53);
  doc.text('Total Saved for Goals', 155, 53);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text(formatCurrency(totalIncome - totalExpense - totalSaving, user.currency), 20, 62);
  doc.setTextColor(37, 99, 235);
  doc.text(formatCurrency(totalIncome, user.currency), 65, 62);
  doc.setTextColor(239, 68, 68);
  doc.text(formatCurrency(totalExpense, user.currency), 110, 62);
  doc.setTextColor(16, 185, 129);
  doc.text(formatCurrency(totalSavings, user.currency), 155, 62);

  // Section 1: Wishlist Items
  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Wishlist Goals Status', 14, 78);

  const wishTableData = wishItems.map(item => [
    item.name,
    item.category,
    formatCurrency(item.price, user.currency),
    formatCurrency(item.savedAmount, user.currency),
    Math.min(Math.round((item.savedAmount / item.price) * 100), 100) + '%',
    item.targetDate,
    item.priority.toUpperCase(),
    item.savedAmount >= item.price ? 'COMPLETED' : 'IN PROGRESS',
  ]);

  autoTable(doc, {
    startY: 82,
    head: [['Item Name', 'Category', 'Target Price', 'Saved', 'Progress', 'Target Date', 'Priority', 'Status']],
    body: wishTableData,
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  // Section 2: Recent Transactions
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY || 140;
  
  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Financial Transactions Record', 14, finalY + 12);

  const transTableData = transactions.slice(0, 15).map(t => [
    t.date,
    t.type.toUpperCase(),
    t.category,
    t.type === 'expense' ? `-${formatCurrency(t.amount, user.currency)}` : `+${formatCurrency(t.amount, user.currency)}`,
    t.note || '-',
  ]);

  autoTable(doc, {
    startY: finalY + 16,
    head: [['Date', 'Type', 'Category', 'Amount', 'Note']],
    body: transTableData,
    headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  // Footer Note
  const pageCount = (doc as unknown as { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`WishPlan App - Page ${i} of ${pageCount} | Automated Financial Planning`, 14, 290);
  }

  doc.save(`WishPlan_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};
