import { ChevronRight, Phone, Calendar } from 'lucide-react';
import type { Customer } from '../types';
import { STAGE_LABELS, STAGE_COLORS } from '../types';

interface CustomerCardProps {
  customer: Customer;
  onClick: () => void;
}

export default function CustomerCard({ customer, onClick }: CustomerCardProps) {
  const stageLabel = STAGE_LABELS[customer.stage];
  const stageColor = STAGE_COLORS[customer.stage];

  return (
    <div onClick={onClick}
      className="bg-white rounded-xl p-3.5 shadow-sm border border-gray-100 active:bg-gray-50 transition-colors cursor-pointer">
      <div className="flex items-center gap-3">
        {/* 头像 */}
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm font-bold shrink-0">
          {customer.name.charAt(0)}
        </div>
        {/* 信息 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-800 text-sm truncate">{customer.name}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium whitespace-nowrap ${stageColor}`}>
              {stageLabel}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
            {customer.phone && (
              <span className="flex items-center gap-0.5">
                <Phone className="w-3 h-3" /> {customer.phone}
              </span>
            )}
            {customer.nextVisitDate && (
              <span className="flex items-center gap-0.5 text-red-400">
                <Calendar className="w-3 h-3" />
                {new Date(customer.nextVisitDate).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
          {/* 需求一行 */}
          {customer.requirement && (
            <p className="text-xs text-gray-500 mt-1 truncate">{customer.requirement}</p>
          )}
        </div>
        <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
      </div>
    </div>
  );
}
