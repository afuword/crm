import { Trash2 } from 'lucide-react';
import type { FollowUp } from '../types';
import { METHOD_LABELS, METHOD_COLORS } from '../types';

interface FollowUpItemProps {
  followUp: FollowUp;
  onDelete?: () => void;
}

export default function FollowUpItem({ followUp, onDelete }: FollowUpItemProps) {
  const date = new Date(followUp.createdAt);
  const dateStr = date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  const timeStr = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex gap-3 animate-slide-up">
      {/* 时间线 */}
      <div className="flex flex-col items-center">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${METHOD_COLORS[followUp.method]}`}>
          {METHOD_LABELS[followUp.method].charAt(0)}
        </div>
        <div className="w-0.5 flex-1 bg-gray-100 my-1" />
      </div>

      {/* 内容 */}
      <div className="flex-1 pb-4">
        <div className="flex items-center justify-between mb-1">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${METHOD_COLORS[followUp.method]}`}>
            {METHOD_LABELS[followUp.method]}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">{dateStr} {timeStr}</span>
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="text-gray-300 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-50">
          {followUp.content && (
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{followUp.content}</p>
          )}
          {followUp.nextPlan && (
            <div className="mt-2 pt-2 border-t border-gray-50">
              <span className="text-xs text-indigo-500 font-medium">📋 下一步：</span>
              <p className="text-sm text-gray-600 mt-0.5">{followUp.nextPlan}</p>
              {followUp.nextDate && (
                <p className="text-xs text-amber-500 mt-1">
                  ⏰ 下次跟进：{new Date(followUp.nextDate).toLocaleDateString('zh-CN')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
