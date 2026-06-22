import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, Target, Star, Clock, Calendar, Phone } from 'lucide-react';
import StatCard from '../components/StatCard';
import { getStats, getAllCustomers, getTodayTodos, getUpcomingVisits } from '../db';
import type { Customer, FollowUp } from '../types';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCustomers: 0, newThisMonth: 0, dealCount: 0, highIntentCount: 0,
  });
  const [upcomingVisits, setUpcomingVisits] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const [todayVisits, setTodayVisits] = useState<Customer[]>([]);
  const [todayFollowUps, setTodayFollowUps] = useState<FollowUp[]>([]);
  const [visitCustomerIds, setVisitCustomerIds] = useState<Set<string>>(new Set());
  const [customerMap, setCustomerMap] = useState<Record<string, Customer>>({});

  useEffect(() => {
    async function load() {
      const [s, customers, uVisits, todos] = await Promise.all([
        getStats(), getAllCustomers(), getUpcomingVisits(), getTodayTodos(),
      ]);
      setStats(s);
      setUpcomingVisits(uVisits.filter((c) => !todos.visitCustomerIds.has(c.id)).slice(0, 5));
      setTodayVisits(todos.visits);
      setTodayFollowUps(todos.followUps);
      setVisitCustomerIds(todos.visitCustomerIds);

      const map: Record<string, Customer> = {};
      customers.forEach((c) => { map[c.id] = c; });
      setCustomerMap(map);
      setLoading(false);
    }
    load();
  }, []);

  const todayTodoCount = todayVisits.length + todayFollowUps.filter((f) => !visitCustomerIds.has(f.customerId)).length;

  if (loading) {
    return (
      <div className="p-4 animate-pulse space-y-3">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="grid grid-cols-2 gap-2">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in">
      {/* 头部 */}
      <div className="mb-4">
        <h1 className="text-lg font-bold text-gray-800">客户管理</h1>
        <p className="text-xs text-gray-400 mt-0.5">
          {todayTodoCount > 0 ? `📋 今日 ${todayTodoCount} 项待办` : '今日无待办 ✓'}
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <StatCard icon={Users} label="客户总数" value={stats.totalCustomers} color="bg-indigo-50 text-indigo-600" />
        <StatCard icon={UserPlus} label="本月新增" value={stats.newThisMonth} color="bg-green-50 text-green-600" />
        <StatCard icon={Star} label="高意向 (A)" value={stats.highIntentCount} color="bg-red-50 text-red-500" />
        <StatCard icon={Target} label="已成交" value={stats.dealCount} color="bg-amber-50 text-amber-600" />
      </div>

      {/* ===== 今日待办 ===== */}
      {todayTodoCount > 0 ? (
        <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-4 mb-4 text-white shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-5 h-5" />
            <h2 className="font-bold text-base">今日待办 ({todayTodoCount})</h2>
          </div>

          {todayVisits.length > 0 && (
            <div className="mb-2">
              <p className="text-xs text-indigo-200 font-medium mb-1.5 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> 预约看房
              </p>
              <div className="space-y-1">
                {todayVisits.map((c) => (
                  <div key={c.id} onClick={() => navigate(`/customers/${c.id}`)}
                    className="flex items-center gap-2 p-2 bg-white/15 rounded-lg active:bg-white/25 cursor-pointer">
                    <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {c.name.charAt(0)}</span>
                    <span className="text-sm font-medium flex-1 truncate">{c.name}</span>
                    <span className="text-xs text-indigo-200 shrink-0">{c.phone}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {todayFollowUps.filter((f) => !visitCustomerIds.has(f.customerId)).length > 0 && (
            <div>
              <p className="text-xs text-indigo-200 font-medium mb-1.5 flex items-center gap-1">
                <Phone className="w-3 h-3" /> 待联系跟进
              </p>
              <div className="space-y-1">
                {todayFollowUps
                  .filter((f) => !visitCustomerIds.has(f.customerId))
                  .map((f) => {
                    const c = customerMap[f.customerId];
                    return (
                      <div key={f.id} onClick={() => navigate(`/customers/${f.customerId}`)}
                        className="flex items-center gap-2 p-2 bg-white/15 rounded-lg active:bg-white/25 cursor-pointer">
                        <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {c?.name?.charAt(0) || '?'}</span>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium">{c?.name || '未知客户'}</span>
                          <p className="text-xs text-indigo-200 truncate">{f.nextPlan || '待联系'}</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-green-50 rounded-xl p-3 mb-4 flex items-center gap-2">
          <span className="text-lg">✅</span>
          <span className="text-sm text-green-700 font-medium">今日无待办，继续保持！</span>
        </div>
      )}

      {/* 即将看房 */}
      {upcomingVisits.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-gray-700 mb-2">📋 即将看房</h2>
          <div className="space-y-1.5">
            {upcomingVisits.map((c) => (
              <div key={c.id} onClick={() => navigate(`/customers/${c.id}`)}
                className="flex items-center gap-3 p-2.5 bg-white rounded-lg border border-gray-100 active:bg-gray-50 cursor-pointer">
                <span className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                  {c.name.charAt(0)}</span>
                <span className="text-sm font-medium text-gray-800 flex-1 truncate">{c.name}</span>
                <span className="text-xs text-indigo-500 shrink-0">
                  {c.nextVisitDate ? new Date(c.nextVisitDate).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' }) : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
