import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Phone, MessageCircle, Plus, Calendar } from 'lucide-react';
import { getCustomerById, deleteCustomer } from '../db';
import { useFollowUps } from '../hooks/useFollowUps';
import FollowUpItem from '../components/FollowUpItem';
import {
  STAGE_LABELS, STAGE_COLORS, PRODUCT_TYPE_LABELS, PURCHASE_PURPOSE_LABELS,
  CUSTOMER_POSITIONING_LABELS, DELIVERY_STATUS_LABELS, ROOM_TYPE_LABELS,
  BUILDING_TYPE_LABELS, DOWN_PAYMENT_LABELS, FLOOR_PREFERENCE_LABELS,
  DECORATION_LABELS, AREA_LABELS,
} from '../types';
import type { Customer, FollowUpMethod } from '../types';

const METHOD_OPTIONS: { value: FollowUpMethod; label: string }[] = [
  { value: 'phone', label: '📞 电话' },
  { value: 'wechat', label: '💬 微信' },
  { value: 'meeting', label: '🤝 见面' },
  { value: 'other', label: '📝 其他' },
];

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const { followUps, loading: fupLoading, add, remove } = useFollowUps(id);

  const [showForm, setShowForm] = useState(false);
  const [fupForm, setFupForm] = useState({
    method: 'phone' as FollowUpMethod,
    content: '',
    nextPlan: '',
    nextDate: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      getCustomerById(id).then((c) => {
        setCustomer(c || null);
        setLoading(false);
      });
    }
  }, [id]);

  const handleDeleteCustomer = async () => {
    if (!id || !customer) return;
    if (!window.confirm(`确定删除客户「${customer.name}」吗？\n相关跟进记录也会一并删除，此操作不可恢复。`)) return;
    await deleteCustomer(id);
    navigate('/customers');
  };

  const handleAddFollowUp = async () => {
    if (!id || !fupForm.content.trim()) return;
    setSaving(true);
    await add({
      customerId: id,
      method: fupForm.method,
      content: fupForm.content,
      nextPlan: fupForm.nextPlan,
      nextDate: fupForm.nextDate ? new Date(fupForm.nextDate) : undefined,
    });
    setFupForm({ method: 'phone', content: '', nextPlan: '', nextDate: '' });
    setShowForm(false);
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="p-5 animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3" />
        <div className="h-40 bg-gray-200 rounded-xl" />
        <div className="h-6 bg-gray-200 rounded w-1/4" />
        {[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-gray-200 rounded-lg" />)}
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="p-5 text-center py-20">
        <p className="text-gray-400">客户不存在</p>
        <button onClick={() => navigate('/customers')} className="mt-4 text-indigo-600 text-sm">返回客户列表</button>
      </div>
    );
  }

  // 辅助渲染标签组
  const TagRow = ({ label, value }: { label: string; value: string }) => {
    if (!value) return null;
    return (
      <span className="inline-flex items-center px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
        <span className="text-gray-400 mr-1">{label}:</span> {value}
      </span>
    );
  };

  return (
    <div className="p-5 animate-fade-in">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-5">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-lg text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-1">
          <button onClick={() => navigate(`/customers/${id}/edit`)} className="p-2 rounded-lg text-gray-400 hover:text-indigo-600">
            <Pencil className="w-5 h-5" />
          </button>
          <button onClick={handleDeleteCustomer} className="p-2 rounded-lg text-gray-400 hover:text-red-500">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 客户信息卡片 */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h1 className="text-xl font-bold text-gray-800">{customer.name}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{customer.profession || '未填写职业'}</p>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STAGE_COLORS[customer.stage]}`}>
            {STAGE_LABELS[customer.stage]}
          </span>
        </div>

        {/* 联系方式 */}
        <div className="flex gap-2 mb-3">
          {customer.phone && (
            <a href={`tel:${customer.phone}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-sm font-medium">
              <Phone className="w-4 h-4" /> {customer.phone}
            </a>
          )}
          {customer.wechat && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium">
              <MessageCircle className="w-4 h-4" /> {customer.wechat}
            </span>
          )}
        </div>

        {/* 需求 */}
        {customer.requirement && (
          <div className="mb-3 p-3 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-600 font-medium mb-1">需求</p>
            <p className="text-sm text-gray-700">{customer.requirement}</p>
          </div>
        )}

        {/* 下次看房时间提醒 */}
        {customer.nextVisitDate && (
          <div className="mb-3 p-3 bg-red-50 rounded-lg flex items-center gap-2">
            <Calendar className="w-4 h-4 text-red-500" />
            <span className="text-sm text-red-600 font-medium">
              🔔 下次看房：{new Date(customer.nextVisitDate).toLocaleDateString('zh-CN', {
                year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
              })}
            </span>
          </div>
        )}

        {/* 购房需求标签 */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <TagRow label="产品" value={customer.productType ? PRODUCT_TYPE_LABELS[customer.productType as keyof typeof PRODUCT_TYPE_LABELS] || '' : ''} />
          <TagRow label="性质" value={customer.purchasePurpose ? PURCHASE_PURPOSE_LABELS[customer.purchasePurpose as keyof typeof PURCHASE_PURPOSE_LABELS] || '' : ''} />
          <TagRow label="定位" value={customer.customerPositioning ? CUSTOMER_POSITIONING_LABELS[customer.customerPositioning as keyof typeof CUSTOMER_POSITIONING_LABELS] || '' : ''} />
          <TagRow label="交房" value={customer.deliveryStatus ? DELIVERY_STATUS_LABELS[customer.deliveryStatus as keyof typeof DELIVERY_STATUS_LABELS] || '' : ''} />
          <TagRow label="房型" value={customer.roomType ? ROOM_TYPE_LABELS[customer.roomType as keyof typeof ROOM_TYPE_LABELS] || '' : ''} />
          <TagRow label="建筑" value={customer.buildingType ? BUILDING_TYPE_LABELS[customer.buildingType as keyof typeof BUILDING_TYPE_LABELS] || '' : ''} />
          {customer.downPayment && (
            <TagRow label="首付" value={customer.downPayment === 'custom' ? (customer.downPaymentCustom || '自定义') : DOWN_PAYMENT_LABELS[customer.downPayment as keyof typeof DOWN_PAYMENT_LABELS] || ''} />
          )}
          {customer.areaPreference && (
            <TagRow label="面积" value={AREA_LABELS[customer.areaPreference as keyof typeof AREA_LABELS] || ''} />
          )}
          <TagRow label="楼层" value={customer.floorPreference ? FLOOR_PREFERENCE_LABELS[customer.floorPreference as keyof typeof FLOOR_PREFERENCE_LABELS] || '' : ''} />
          <TagRow label="装修" value={customer.decoration ? DECORATION_LABELS[customer.decoration as keyof typeof DECORATION_LABELS] || '' : ''} />
          {customer.needSchool && (
            <span className="inline-flex items-center px-2.5 py-1 bg-orange-50 text-orange-600 rounded-full text-xs">🎒 需要学区</span>
          )}
        </div>

        {/* 来源 + 标签 */}
        <div className="flex flex-wrap gap-1.5 text-xs text-gray-500">
          {customer.source && (
            <span className="px-2 py-1 bg-gray-100 rounded-full">来源：{customer.source}</span>
          )}
          {customer.tags.map((tag) => (
            <span key={tag} className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full">{tag}</span>
          ))}
        </div>

        {customer.notes && (
          <div className="mt-3 pt-3 border-t border-gray-50">
            <p className="text-xs text-gray-400 mb-1">备注</p>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">{customer.notes}</p>
          </div>
        )}

        <p className="text-xs text-gray-400 mt-3">
          创建于 {new Date(customer.createdAt).toLocaleDateString('zh-CN')}
        </p>
      </div>

      {/* 跟进记录 */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-gray-700">跟进记录 ({followUps.length})</h2>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-medium active:bg-indigo-700">
          <Plus className="w-4 h-4" /> 新增跟进
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-indigo-100 mb-4 animate-slide-up">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">新增跟进记录</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">跟进方式</label>
              <div className="flex gap-2 flex-wrap">
                {METHOD_OPTIONS.map((m) => (
                  <button key={m.value}
                    onClick={() => setFupForm({ ...fupForm, method: m.value })}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      fupForm.method === m.value ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>{m.label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">沟通内容 *</label>
              <textarea placeholder="记录沟通的主要内容..." value={fupForm.content}
                onChange={(e) => setFupForm({ ...fupForm, content: e.target.value })}
                rows={3} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">下一步计划</label>
              <textarea placeholder="下一步要做什么？" value={fupForm.nextPlan}
                onChange={(e) => setFupForm({ ...fupForm, nextPlan: e.target.value })}
                rows={2} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">下次跟进日期</label>
              <input type="date" value={fupForm.nextDate}
                onChange={(e) => setFupForm({ ...fupForm, nextDate: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">取消</button>
              <button onClick={handleAddFollowUp} disabled={!fupForm.content.trim() || saving}
                className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                {saving ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}

      {fupLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />)}
        </div>
      ) : followUps.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-400 text-sm">还没有跟进记录</p>
        </div>
      ) : (
        <div className="ml-1">
          {followUps.map((f) => (
            <FollowUpItem key={f.id} followUp={f}
              onDelete={() => {
                if (window.confirm('确定删除这条跟进记录吗？')) remove(f.id);
              }} />
          ))}
        </div>
      )}
    </div>
  );
}
