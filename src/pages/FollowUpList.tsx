import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FollowUpItem from '../components/FollowUpItem';
import EmptyState from '../components/EmptyState';
import { getRecentFollowUps, getAllCustomers } from '../db';
import { deleteFollowUp } from '../db';
import type { FollowUp, Customer } from '../types';
import { ListChecks } from 'lucide-react';

export default function FollowUpList() {
  const navigate = useNavigate();
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [customerMap, setCustomerMap] = useState<Record<string, Customer>>({});
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const [fups, customers] = await Promise.all([
      getRecentFollowUps(50),
      getAllCustomers(),
    ]);
    setFollowUps(fups);
    const map: Record<string, Customer> = {};
    customers.forEach((c) => { map[c.id] = c; });
    setCustomerMap(map);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('确定删除这条跟进记录吗？')) return;
    await deleteFollowUp(id);
    setFollowUps((prev) => prev.filter((f) => f.id !== id));
  };

  if (loading) {
    return (
      <div className="p-5 animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-20 bg-gray-200 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-5 animate-fade-in">
      <h1 className="text-xl font-bold text-gray-800 mb-4">跟进记录</h1>

      {followUps.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="还没有跟进记录"
          description="在客户详情页可以添加跟进记录"
        />
      ) : (
        <div className="ml-1">
          {followUps.map((f) => {
            const customer = customerMap[f.customerId];
            return (
              <div key={f.id} onClick={() => navigate(`/customers/${f.customerId}`)} className="cursor-pointer">
                {customer && (
                  <p className="text-xs text-indigo-600 font-medium mb-1 ml-11">
                    {customer.name}
                  </p>
                )}
                <FollowUpItem
                  followUp={f}
                  onDelete={() => handleDelete(f.id)}
                />
              </div>
            );
          })}
        </div>
      )}

      {followUps.length > 0 && (
        <p className="text-center text-xs text-gray-400 mt-4">
          共 {followUps.length} 条跟进记录
        </p>
      )}
    </div>
  );
}
