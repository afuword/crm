import Dexie, { type Table } from 'dexie';
import * as XLSX from 'xlsx';
import type { Customer, FollowUp } from '../types';
import {
  STAGE_LABELS, PRODUCT_TYPE_LABELS, PURCHASE_PURPOSE_LABELS,
  CUSTOMER_POSITIONING_LABELS, DELIVERY_STATUS_LABELS, ROOM_TYPE_LABELS,
  BUILDING_TYPE_LABELS, DOWN_PAYMENT_LABELS, FLOOR_PREFERENCE_LABELS,
  DECORATION_LABELS, METHOD_LABELS, AREA_LABELS,
} from '../types';

class CRMDatabase extends Dexie {
  customers!: Table<Customer, string>;
  followUps!: Table<FollowUp, string>;

  constructor() {
    super('CRMApp');

    this.version(2).stores({
      customers: 'id, name, phone, stage, nextVisitDate, createdAt, updatedAt',
      followUps: 'id, customerId, method, createdAt, nextDate',
    }).upgrade(() => {
      // v1 -> v2: 新增字段在 Dexie 中不需要显式迁移，NoSQL 自动支持
    });
  }
}

export const db = new CRMDatabase();

// ========== 客户 CRUD ==========

export async function getAllCustomers(): Promise<Customer[]> {
  return db.customers.orderBy('updatedAt').reverse().toArray();
}

export async function getCustomerById(id: string): Promise<Customer | undefined> {
  return db.customers.get(id);
}

export async function searchCustomers(query: string): Promise<Customer[]> {
  const q = query.toLowerCase();
  return db.customers
    .filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.profession.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
    )
    .toArray();
}

export async function getCustomersByStage(stage: string): Promise<Customer[]> {
  if (stage === 'all') return getAllCustomers();
  return db.customers.where('stage').equals(stage).toArray();
}

export async function addCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.customers.add({
    ...customer,
    id,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function updateCustomer(id: string, data: Partial<Customer>): Promise<void> {
  await db.customers.update(id, { ...data, updatedAt: new Date() });
}

export async function deleteCustomer(id: string): Promise<void> {
  await db.customers.delete(id);
  await db.followUps.where('customerId').equals(id).delete();
}

// ========== 跟进记录 CRUD ==========

export async function getFollowUpsByCustomer(customerId: string): Promise<FollowUp[]> {
  return db.followUps.where('customerId').equals(customerId).reverse().sortBy('createdAt');
}

export async function getRecentFollowUps(limit = 20): Promise<FollowUp[]> {
  return db.followUps.orderBy('createdAt').reverse().limit(limit).toArray();
}

export async function getTodayFollowUps(): Promise<FollowUp[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return db.followUps
    .filter((f) => {
      if (!f.nextDate) return false;
      const d = new Date(f.nextDate);
      return d >= today && d < tomorrow;
    })
    .toArray();
}

export async function addFollowUp(data: Omit<FollowUp, 'id' | 'createdAt'>): Promise<string> {
  const id = crypto.randomUUID();
  await db.followUps.add({
    ...data,
    id,
    createdAt: new Date(),
  });
  await db.customers.update(data.customerId, { updatedAt: new Date() });
  return id;
}

export async function deleteFollowUp(id: string): Promise<void> {
  await db.followUps.delete(id);
}

// ========== 看房提醒 ==========

export async function getUpcomingVisits(): Promise<Customer[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return db.customers
    .filter((c) => {
      if (!c.nextVisitDate) return false;
      const d = new Date(c.nextVisitDate);
      return d >= today;
    })
    .toArray();
}

export async function getTodayVisits(): Promise<Customer[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return db.customers
    .filter((c) => {
      if (!c.nextVisitDate) return false;
      const d = new Date(c.nextVisitDate);
      return d >= today && d < tomorrow;
    })
    .toArray();
}

// 今日待联系 = 今日看房 + 今日待跟进（去重）
export async function getTodayTodos(): Promise<{
  visits: Customer[];
  followUps: FollowUp[];
  visitCustomerIds: Set<string>;
}> {
  const [visits, followUps] = await Promise.all([
    getTodayVisits(),
    getTodayFollowUps(),
  ]);
  return {
    visits,
    followUps,
    visitCustomerIds: new Set(visits.map((v) => v.id)),
  };
}

// ========== 统计 ==========

export async function getStats() {
  const customers = await db.customers.toArray();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const totalCustomers = customers.length;
  const newThisMonth = customers.filter((c) => new Date(c.createdAt) >= monthStart).length;
  const dealCount = customers.filter((c) => c.stage === 'deal').length;
  const highIntentCount = customers.filter((c) => c.stage === 'a_high').length;

  const todayVisits = await getTodayVisits();

  return {
    totalCustomers,
    newThisMonth,
    dealCount,
    highIntentCount,
    todayVisitCount: todayVisits.length,
    todayVisits,
  };
}

// ========== Excel 导出 ==========

export async function exportToExcel(): Promise<void> {
  const customers = await db.customers.toArray();
  const followUps = await db.followUps.toArray();

  const customerRows = customers.map((c) => ({
    '姓名': c.name,
    '电话': c.phone,
    '微信': c.wechat || '',
    '职业': c.profession,
    '需求': c.requirement,
    '来源': c.source,
    '阶段': STAGE_LABELS[c.stage] || c.stage,
    '标签': c.tags.join('、'),
    '产品类型': c.productType ? PRODUCT_TYPE_LABELS[c.productType as keyof typeof PRODUCT_TYPE_LABELS] || '' : '',
    '购房性质': c.purchasePurpose ? PURCHASE_PURPOSE_LABELS[c.purchasePurpose as keyof typeof PURCHASE_PURPOSE_LABELS] || '' : '',
    '客户定位': c.customerPositioning ? CUSTOMER_POSITIONING_LABELS[c.customerPositioning as keyof typeof CUSTOMER_POSITIONING_LABELS] || '' : '',
    '交房状态': c.deliveryStatus ? DELIVERY_STATUS_LABELS[c.deliveryStatus as keyof typeof DELIVERY_STATUS_LABELS] || '' : '',
    '房型': c.roomType ? ROOM_TYPE_LABELS[c.roomType as keyof typeof ROOM_TYPE_LABELS] || '' : '',
    '建筑形态': c.buildingType ? BUILDING_TYPE_LABELS[c.buildingType as keyof typeof BUILDING_TYPE_LABELS] || '' : '',
    '首付预算': c.downPayment === 'custom' ? `${c.downPaymentCustom || '自定义'}万` : (c.downPayment ? DOWN_PAYMENT_LABELS[c.downPayment as keyof typeof DOWN_PAYMENT_LABELS] || '' : ''),
    '面积偏好': c.areaPreference ? AREA_LABELS[c.areaPreference as keyof typeof AREA_LABELS] || '' : '',
    '楼层偏好': c.floorPreference ? FLOOR_PREFERENCE_LABELS[c.floorPreference as keyof typeof FLOOR_PREFERENCE_LABELS] || '' : '',
    '装修状况': c.decoration ? DECORATION_LABELS[c.decoration as keyof typeof DECORATION_LABELS] || '' : '',
    '学区需求': c.needSchool ? '需要' : '不需要',
    '下次看房': c.nextVisitDate ? new Date(c.nextVisitDate).toLocaleDateString('zh-CN') : '',
    '备注': c.notes,
    '创建时间': new Date(c.createdAt).toLocaleString('zh-CN'),
    '更新时间': new Date(c.updatedAt).toLocaleString('zh-CN'),
  }));

  const followUpRows = followUps.map((f) => {
    const c = customers.find((x) => x.id === f.customerId);
    return {
      '客户姓名': c?.name || '(已删除)',
      '跟进方式': METHOD_LABELS[f.method] || f.method,
      '沟通内容': f.content,
      '下一步计划': f.nextPlan,
      '下次跟进日期': f.nextDate ? new Date(f.nextDate).toLocaleDateString('zh-CN') : '',
      '跟进时间': new Date(f.createdAt).toLocaleString('zh-CN'),
    };
  });

  const wb = XLSX.utils.book_new();
  const customerSheet = XLSX.utils.json_to_sheet(customerRows);
  const followUpSheet = XLSX.utils.json_to_sheet(followUpRows);

  customerSheet['!cols'] = Array(25).fill(null).map((_, i) => ({ wch: i < 6 ? 12 : 14 }));
  followUpSheet['!cols'] = [
    { wch: 10 }, { wch: 10 }, { wch: 30 },
    { wch: 20 }, { wch: 14 }, { wch: 18 },
  ];

  XLSX.utils.book_append_sheet(wb, customerSheet, '客户列表');
  XLSX.utils.book_append_sheet(wb, followUpSheet, '跟进记录');

  XLSX.writeFile(wb, `CRM客户数据-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

// ========== JSON 备份 ==========

export async function exportAllData(): Promise<string> {
  const customers = await db.customers.toArray();
  const followUps = await db.followUps.toArray();
  return JSON.stringify({ customers, followUps, exportDate: new Date().toISOString() }, null, 2);
}

export async function importAllData(json: string): Promise<void> {
  const data = JSON.parse(json);
  if (data.customers && Array.isArray(data.customers)) {
    await db.customers.bulkPut(data.customers);
  }
  if (data.followUps && Array.isArray(data.followUps)) {
    await db.followUps.bulkPut(data.followUps);
  }
}
