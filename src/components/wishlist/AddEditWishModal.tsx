import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon, Upload, Target, Calendar, Tag, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WishItem, Priority, Category } from '../../types';
import { formatCurrency } from '../../utils/calculations';

interface AddEditWishModalProps {
  item?: WishItem | null;
  onClose: () => void;
}

const PRESET_IMAGES = [
  { label: 'iPhone / Smartphone', url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&auto=format&fit=crop&q=80' },
  { label: 'Gaming PC / Setup', url: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80' },
  { label: 'Camera / Photography', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80' },
  { label: 'Japan / Vacation Travel', url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80' },
  { label: 'MacBook / Laptop', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80' },
  { label: 'PlayStation / Console', url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&auto=format&fit=crop&q=80' },
  { label: 'Car / Motorcycle', url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80' },
  { label: 'Watch / Luxury Fashion', url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop&q=80' },
];

const CATEGORIES: Category[] = [
  'Electronics',
  'Vehicle',
  'Fashion',
  'Travel',
  'Home',
  'Education',
  'Entertainment',
  'Health',
  'Other',
];

export const AddEditWishModal: React.FC<AddEditWishModalProps> = ({ item, onClose }) => {
  const { addWishItem, editWishItem, t, user, transactions } = useApp();

  const [name, setName] = useState(item?.name || '');
  const [category, setCategory] = useState<Category>(item?.category || 'Electronics');
  const [price, setPrice] = useState<number | ''>(item?.price || '');
  const [targetDate, setTargetDate] = useState(item?.targetDate || '');
  const [priority, setPriority] = useState<Priority>(item?.priority || 'medium');
  const [image, setImage] = useState(item?.image || PRESET_IMAGES[0].url);
  const [notes, setNotes] = useState(item?.notes || '');
  const [initialDeposit, setInitialDeposit] = useState<number | ''>('');
  const [customImageTab, setCustomImageTab] = useState<'preset' | 'url' | 'upload'>('preset');

  useEffect(() => {
    if (!item && !targetDate) {
      // Default target date: 3 months from now
      const d = new Date();
      d.setMonth(d.getMonth() + 3);
      setTargetDate(d.toISOString().split('T')[0]);
    }
  }, [item, targetDate]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPrice = typeof price === 'number' ? price : parseFloat(price);
    if (!name.trim() || !finalPrice || finalPrice <= 0 || !targetDate) return;

    if (item) {
      editWishItem(item.id, {
        name: name.trim(),
        category,
        price: finalPrice,
        targetDate,
        priority,
        image,
        notes: notes.trim(),
      });
    } else {
      const initDep = typeof initialDeposit === 'number' ? initialDeposit : parseFloat(initialDeposit) || 0;
      
      if (initDep > 0) {
        const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        const totalSaving = transactions.filter(t => t.type === 'saving').reduce((sum, t) => sum + t.amount, 0);
        const availableBalance = totalIncome - totalExpense - totalSaving;

        if (initDep > availableBalance) {
          alert(`ยอดเงินคงเหลือไม่เพียงพอ (คงเหลือ ${formatCurrency(availableBalance, user?.currency)})`);
          return;
        }
      }

      addWishItem({
        name: name.trim(),
        category,
        price: finalPrice,
        targetDate,
        priority,
        image,
        notes: notes.trim(),
        initialDeposit: initDep,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {item ? t.editWish : t.addNewWish}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Item Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.itemName} *
            </label>
            <input
              type="text"
              required
              placeholder="เช่น iPhone 18 Pro, ทริปเที่ยวญี่ปุ่น..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          {/* Price & Target Date Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {t.itemPrice} ({user?.currency || 'THB'}) *
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="45000"
                value={price}
                onChange={(e) => setPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {t.targetDate} *
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {t.category}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                {t.priority}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['high', 'medium', 'low'] as Priority[]).map((p) => {
                  const isSelected = priority === p;
                  return (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPriority(p)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all capitalize ${
                        isSelected
                          ? p === 'high'
                            ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                            : p === 'medium'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                            : 'bg-blue-500 text-white border-blue-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Initial Deposit (Only when creating new item) */}
          {!item && (
            <div>
              <label className="block text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1.5">
                เงินเริ่มต้นเป้าหมายนี้ (ออมล่วงหน้าทันที)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={initialDeposit}
                onChange={(e) => setInitialDeposit(e.target.value === '' ? '' : parseFloat(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          )}

          {/* Image Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {t.itemImage}
              </label>
              <div className="flex gap-1 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setCustomImageTab('preset')}
                  className={`px-2 py-0.5 rounded-md ${customImageTab === 'preset' ? 'bg-emerald-500 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  คลังรูป
                </button>
                <button
                  type="button"
                  onClick={() => setCustomImageTab('url')}
                  className={`px-2 py-0.5 rounded-md ${customImageTab === 'url' ? 'bg-emerald-500 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  ใส่ลิงก์ URL
                </button>
                <button
                  type="button"
                  onClick={() => setCustomImageTab('upload')}
                  className={`px-2 py-0.5 rounded-md ${customImageTab === 'upload' ? 'bg-emerald-500 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  อัปโหลด
                </button>
              </div>
            </div>

            {/* Tab: Presets */}
            {customImageTab === 'preset' && (
              <div className="grid grid-cols-4 gap-2">
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setImage(preset.url)}
                    className={`relative rounded-xl overflow-hidden aspect-video border-2 transition-all group ${
                      image === preset.url ? 'border-emerald-500 ring-2 ring-emerald-500/30 scale-95' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-black/60 text-[9px] text-white p-0.5 truncate text-center">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Tab: URL */}
            {customImageTab === 'url' && (
              <input
                type="url"
                placeholder="วางลิงก์รูปภาพ https://..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            )}

            {/* Tab: Upload */}
            {customImageTab === 'upload' && (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <Upload className="w-6 h-6 text-slate-400 mb-1" />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">คลิกเพื่อเลือกไฟล์รูปภาพจากอุปกรณ์</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            )}

            {/* Preview Image */}
            {image && (
              <div className="mt-2 flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                <img src={image} alt="Preview" className="w-14 h-14 rounded-lg object-cover border" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">ตัวอย่างรูปภาพที่เลือก</p>
                  <p className="text-[10px] text-slate-400 truncate">{image}</p>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              {t.notes}
            </label>
            <textarea
              rows={2}
              placeholder="สเปกสินค้า, ลิงก์ร้านค้า, แรงบันดาลใจ..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/30 transition-all active:scale-95"
            >
              {item ? t.save : t.add}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
