import { useState } from 'react';
import { Download, Upload, Trash2, Database, Info, FileSpreadsheet } from 'lucide-react';
import { exportAllData, exportToExcel, importAllData, db } from '../db';

export default function Settings() {
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExportExcel = async () => {
    try {
      await exportToExcel();
      setMessage({ type: 'success', text: 'Excel 导出成功' });
    } catch {
      setMessage({ type: 'error', text: '导出失败，请重试' });
    }
  };

  const handleExportJSON = async () => {
    try {
      const json = await exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage({ type: 'success', text: 'JSON 导出成功' });
    } catch {
      setMessage({ type: 'error', text: '导出失败，请重试' });
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        if (!window.confirm('导入数据将合并到现有数据中，确定继续？')) return;
        await importAllData(text);
        setMessage({ type: 'success', text: '数据导入成功' });
      } catch {
        setMessage({ type: 'error', text: '文件格式错误，导入失败' });
      }
    };
    input.click();
  };

  const handleClearAll = async () => {
    if (!window.confirm('⚠️ 确定清空所有数据吗？\n\n此操作不可恢复！建议先导出备份。')) return;
    if (!window.confirm('再次确认：清空所有客户和跟进记录？')) return;

    await db.customers.clear();
    await db.followUps.clear();
    setMessage({ type: 'success', text: '所有数据已清空' });
  };

  return (
    <div className="p-5 animate-fade-in">
      <h1 className="text-xl font-bold text-gray-800 mb-5">设置</h1>

      {/* 消息提示 */}
      {message && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm font-medium ${
            message.type === 'success'
              ? 'bg-green-50 text-green-600'
              : 'bg-red-50 text-red-600'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* 数据管理 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-4">
        <div className="p-4 border-b border-gray-50">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <Database className="w-4 h-4" />
            数据管理
          </h2>
        </div>

        <button
          onClick={handleExportExcel}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-gray-50 transition-colors border-b border-gray-50"
        >
          <FileSpreadsheet className="w-5 h-5 text-green-600" />
          <div>
            <p className="text-sm font-medium text-gray-700">导出 Excel</p>
            <p className="text-xs text-gray-400">导出 .xlsx 文件，包含客户列表和跟进记录两个工作表</p>
          </div>
        </button>

        <button
          onClick={handleExportJSON}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-gray-50 transition-colors border-b border-gray-50"
        >
          <Download className="w-5 h-5 text-indigo-500" />
          <div>
            <p className="text-sm font-medium text-gray-700">导出 JSON（备份）</p>
            <p className="text-xs text-gray-400">完整数据备份，可用于恢复</p>
          </div>
        </button>

        <button
          onClick={handleImport}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-gray-50 transition-colors border-b border-gray-50"
        >
          <Upload className="w-5 h-5 text-green-500" />
          <div>
            <p className="text-sm font-medium text-gray-700">导入 JSON 数据</p>
            <p className="text-xs text-gray-400">从备份文件恢复数据（合并模式）</p>
          </div>
        </button>

        <button
          onClick={handleClearAll}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-gray-50 transition-colors"
        >
          <Trash2 className="w-5 h-5 text-red-500" />
          <div>
            <p className="text-sm font-medium text-red-600">清空所有数据</p>
            <p className="text-xs text-gray-400">删除所有客户和跟进记录</p>
          </div>
        </button>
      </div>

      {/* 关于 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-50">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <Info className="w-4 h-4" />
            关于
          </h2>
        </div>
        <div className="p-4">
          <p className="text-sm text-gray-600 font-medium">CRM 客户管理</p>
          <p className="text-xs text-gray-400 mt-1">版本 1.1.0</p>
          <p className="text-xs text-gray-400 mt-3">
            数据存储在浏览器本地（IndexedDB），支持离线使用。
            建议定期导出 Excel 或 JSON 备份。
          </p>
        </div>
      </div>
    </div>
  );
}
