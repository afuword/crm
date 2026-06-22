import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import CustomerCard from '../components/CustomerCard';
import EmptyState from '../components/EmptyState';
import { useCustomers } from '../hooks/useCustomers';
import { STAGE_LABELS } from '../types';
import type { CustomerStage } from '../types';

const STAGES = ['all', 'a_high', 'b_low', 'c_none', 'deal', 'lost'] as const;

export default function CustomerList() {
  const navigate = useNavigate();
  const { customers, loading, search, filterByStage } = useCustomers();
  const [query, setQuery] = useState('');
  const [activeStage, setActiveStage] = useState<string>('all');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        search(query);
      } else if (activeStage !== 'all') {
        filterByStage(activeStage);
      } else {
        filterByStage('all');
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, activeStage, search, filterByStage]);

  return (
    <div className="p-4 animate-fade-in">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-lg font-bold text-gray-800">客户列表</h1>
        <button
          onClick={() => setShowSearch(!showSearch)}
          className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
            showSearch ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400'
          }`}
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      {/* 搜索框 */}
      {showSearch && (
        <div className="mb-3 animate-slide-up">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索姓名、电话、职业..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 阶段筛选 */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto scrollbar-hide">
        {STAGES.map((stage) => (
          <button
            key={stage}
            onClick={() => setActiveStage(stage)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeStage === stage
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-500 border border-gray-200'
            }`}
          >
            {stage === 'all' ? '全部' : STAGE_LABELS[stage as CustomerStage]}
          </button>
        ))}
      </div>

      {/* 客户列表 */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          title={query ? '没有匹配的客户' : '还没有客户'}
          description={query ? '试试其他关键词' : '点击底部「新增」按钮添加客户'}
        />
      ) : (
        <div className="space-y-2">
          {customers.map((c) => (
            <CustomerCard
              key={c.id}
              customer={c}
              onClick={() => navigate(`/customers/${c.id}`)}
            />
          ))}
        </div>
      )}

      {customers.length > 0 && (
        <p className="text-center text-xs text-gray-400 mt-4">共 {customers.length} 个客户</p>
      )}
    </div>
  );
}
