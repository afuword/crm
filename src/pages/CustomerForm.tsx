import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import { useCustomers } from '../hooks/useCustomers';
import { getCustomerById } from '../db';
import {
  STAGE_LABELS, PRODUCT_TYPE_LABELS, PURCHASE_PURPOSE_LABELS,
  CUSTOMER_POSITIONING_LABELS, DELIVERY_STATUS_LABELS, ROOM_TYPE_LABELS,
  BUILDING_TYPE_LABELS, DOWN_PAYMENT_LABELS, FLOOR_PREFERENCE_LABELS,
  DECORATION_LABELS, SOURCES, AREA_LABELS,
} from '../types';
import type {
  CustomerStage, ProductType, PurchasePurpose, CustomerPositioning,
  DeliveryStatus, RoomType, BuildingType, DownPayment,
  FloorPreference, Decoration, AreaPreference,
} from '../types';

const STAGES: CustomerStage[] = ['a_high', 'b_low', 'c_none', 'lost', 'deal'];

const defaultForm = {
  name: '', phone: '', wechat: '', profession: '',
  requirement: '', source: '', tags: [] as string[],
  stage: 'a_high' as CustomerStage,
  productType: '' as ProductType | '',
  purchasePurpose: '' as PurchasePurpose | '',
  customerPositioning: '' as CustomerPositioning | '',
  deliveryStatus: '' as DeliveryStatus | '',
  roomType: '' as RoomType | '',
  buildingType: '' as BuildingType | '',
  downPayment: '' as DownPayment | '',
  downPaymentCustom: '',
  areaPreference: '' as AreaPreference | '',
  floorPreference: '' as FloorPreference | '',
  decoration: '' as Decoration | '',
  needSchool: false,
  nextVisitDate: '' as string,
  notes: '',
};

// 单选按钮组组件
function OptionGroup({ label, options, value, onChange }: {
  label: string;
  options: { key: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 mb-1.5 block">{label}</label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button key={opt.key} type="button"
            onClick={() => onChange(value === opt.key ? '' : opt.key)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              value === opt.key
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 active:bg-gray-200'
            }`}>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function CustomerForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const { add, update } = useCustomers();

  const [form, setForm] = useState(defaultForm);
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (id) {
      getCustomerById(id).then((customer) => {
        if (customer) {
          setForm({
            name: customer.name,
            phone: customer.phone,
            wechat: customer.wechat || '',
            profession: customer.profession,
            requirement: customer.requirement,
            source: customer.source,
            tags: customer.tags,
            stage: customer.stage,
            productType: customer.productType,
            purchasePurpose: customer.purchasePurpose,
            customerPositioning: customer.customerPositioning,
            deliveryStatus: customer.deliveryStatus,
            roomType: customer.roomType,
            buildingType: customer.buildingType,
            downPayment: customer.downPayment,
            downPaymentCustom: customer.downPaymentCustom || '',
            areaPreference: customer.areaPreference,
            floorPreference: customer.floorPreference,
            decoration: customer.decoration,
            needSchool: customer.needSchool,
            nextVisitDate: customer.nextVisitDate
              ? new Date(customer.nextVisitDate).toISOString().slice(0, 10)
              : '',
            notes: customer.notes,
          });
        }
        setFetching(false);
      });
    }
  }, [id]);

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    setLoading(true);
    const data: any = { ...form };
    data.nextVisitDate = form.nextVisitDate ? new Date(form.nextVisitDate) : undefined;
    if (isEdit && id) await update(id, data);
    else await add(data);
    setLoading(false);
    navigate(-1);
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) setForm({ ...form, tags: [...form.tags, tag] });
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    setForm({ ...form, tags: form.tags.filter((t) => t !== tag) });
  };

  if (fetching) {
    return (
      <div className="p-4 animate-pulse space-y-3">
        {[...Array(6)].map((_, i) => <div key={i} className="h-12 bg-gray-200 rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in pb-8">
      {/* 头部 */}
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => navigate(-1)} className="p-1.5 -ml-1.5 rounded-lg text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">{isEdit ? '编辑客户' : '新增客户'}</h1>
        <span className="text-xs text-gray-400 ml-auto">v1.1</span>
      </div>

      <div className="space-y-3">

        {/* ===== 基本信息 ===== */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-indigo-500 rounded-full" />
            基本信息
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">姓名 *</label>
              <input type="text" placeholder="客户姓名" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">电话</label>
              <input type="tel" placeholder="手机号码" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">微信</label>
              <input type="text" placeholder="微信号" value={form.wechat}
                onChange={(e) => setForm({ ...form, wechat: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">职业</label>
              <input type="text" placeholder="职业/行业" value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">客户阶段</label>
              <select value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value as CustomerStage })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">来源渠道</label>
              <select value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                <option value="">请选择</option>
                {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-3">
            <label className="text-xs text-gray-400 mb-1 block">需求描述</label>
            <textarea placeholder="客户购房需求" value={form.requirement}
              onChange={(e) => setForm({ ...form, requirement: e.target.value })}
              rows={2} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none" />
          </div>
        </div>

        {/* ===== 购房偏好 ===== */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-amber-500 rounded-full" />
            购房偏好
          </h2>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-x-3 gap-y-3">
              <OptionGroup label="购房性质" value={form.purchasePurpose}
                options={Object.entries(PURCHASE_PURPOSE_LABELS).map(([k, v]) => ({ key: k, label: v }))}
                onChange={(v) => setForm({ ...form, purchasePurpose: v as PurchasePurpose | '' })} />
              <OptionGroup label="产品类型" value={form.productType}
                options={Object.entries(PRODUCT_TYPE_LABELS).map(([k, v]) => ({ key: k, label: v }))}
                onChange={(v) => setForm({ ...form, productType: v as ProductType | '' })} />
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-3">
              <OptionGroup label="客户定位" value={form.customerPositioning}
                options={Object.entries(CUSTOMER_POSITIONING_LABELS).map(([k, v]) => ({ key: k, label: v }))}
                onChange={(v) => setForm({ ...form, customerPositioning: v as CustomerPositioning | '' })} />
              <OptionGroup label="交房状态" value={form.deliveryStatus}
                options={Object.entries(DELIVERY_STATUS_LABELS).map(([k, v]) => ({ key: k, label: v }))}
                onChange={(v) => setForm({ ...form, deliveryStatus: v as DeliveryStatus | '' })} />
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-3">
              <OptionGroup label="房型" value={form.roomType}
                options={Object.entries(ROOM_TYPE_LABELS).map(([k, v]) => ({ key: k, label: v }))}
                onChange={(v) => setForm({ ...form, roomType: v as RoomType | '' })} />
              <OptionGroup label="建筑形态" value={form.buildingType}
                options={Object.entries(BUILDING_TYPE_LABELS).map(([k, v]) => ({ key: k, label: v }))}
                onChange={(v) => setForm({ ...form, buildingType: v as BuildingType | '' })} />
            </div>
          </div>
        </div>

        {/* ===== 预算 & 面积 ===== */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-green-500 rounded-full" />
            预算 & 面积
          </h2>
          <div className="space-y-3">
            <OptionGroup label="首付预算" value={form.downPayment}
              options={Object.entries(DOWN_PAYMENT_LABELS).map(([k, v]) => ({ key: k, label: v }))}
              onChange={(v) => setForm({ ...form, downPayment: v as DownPayment | '' })} />
            {form.downPayment === 'custom' && (
              <div className="flex items-center gap-2">
                <input type="text" inputMode="decimal" placeholder="自定义金额" value={form.downPaymentCustom}
                  onChange={(e) => setForm({ ...form, downPaymentCustom: e.target.value })}
                  className="flex-1 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                <span className="text-sm text-gray-500 font-medium">万</span>
              </div>
            )}
            <OptionGroup label="面积偏好" value={form.areaPreference}
              options={Object.entries(AREA_LABELS).map(([k, v]) => ({ key: k, label: v }))}
              onChange={(v) => setForm({ ...form, areaPreference: v as AreaPreference | '' })} />
          </div>
        </div>

        {/* ===== 其他偏好 ===== */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-purple-500 rounded-full" />
            其他偏好
          </h2>
          <div className="space-y-3">
            <OptionGroup label="楼层偏好" value={form.floorPreference}
              options={Object.entries(FLOOR_PREFERENCE_LABELS).map(([k, v]) => ({ key: k, label: v }))}
              onChange={(v) => setForm({ ...form, floorPreference: v as FloorPreference | '' })} />
            <OptionGroup label="装修状况" value={form.decoration}
              options={Object.entries(DECORATION_LABELS).map(([k, v]) => ({ key: k, label: v }))}
              onChange={(v) => setForm({ ...form, decoration: v as Decoration | '' })} />
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">学区/教育配套</label>
              <div className="flex gap-2">
                <button type="button"
                  onClick={() => setForm({ ...form, needSchool: false })}
                  className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    !form.needSchool ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>不需要</button>
                <button type="button"
                  onClick={() => setForm({ ...form, needSchool: true })}
                  className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    form.needSchool ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>🎒 需要学区</button>
              </div>
            </div>
          </div>
        </div>

        {/* ===== 看房 & 标签 ===== */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-red-500 rounded-full" />
            看房 & 标签
          </h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">🔔 下次看房时间</label>
              <input type="date" value={form.nextVisitDate}
                onChange={(e) => setForm({ ...form, nextVisitDate: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">标签</label>
              <div className="flex gap-1.5 mb-2 flex-wrap">
                {form.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-600 text-xs rounded-full">
                    {tag}
                    <button onClick={() => removeTag(tag)}><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" placeholder="输入标签" value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                <button type="button" onClick={addTag}
                  className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium active:bg-gray-200">添加</button>
              </div>
            </div>
          </div>
        </div>

        {/* ===== 备注 ===== */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-gray-400 rounded-full" />
            备注
          </h2>
          <textarea placeholder="其他备注信息" value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={3} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none" />
        </div>

        {/* 提交 */}
        <button onClick={handleSubmit} disabled={!form.name.trim() || loading}
          className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-semibold text-base disabled:opacity-50 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-sm">
          <Save className="w-4 h-4" />
          {loading ? '保存中...' : '保存客户'}
        </button>
      </div>
    </div>
  );
}
