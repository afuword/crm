// 客户阶段
export type CustomerStage = 'a_high' | 'b_low' | 'c_none' | 'lost' | 'deal';

// 跟进方式
export type FollowUpMethod = 'phone' | 'wechat' | 'meeting' | 'other';

// 产品类型
export type ProductType = 'high_rise' | 'villa' | 'commercial' | 'garden_house';

// 购房性质
export type PurchasePurpose = 'self_live' | 'invest';

// 客户定位
export type CustomerPositioning = 'rigid' | 'rigid_improve' | 'improve';

// 交房状态
export type DeliveryStatus = 'ready' | 'off_plan';

// 房型
export type RoomType = 'two' | 'three' | 'four' | 'five_plus';

// 建筑形态
export type BuildingType = 'fourth_gen' | 'traditional' | 'skip_floor';

// 面积偏好
export type AreaPreference = '80' | '100' | '120' | '140_plus';

// 首付预算
export type DownPayment = 'low' | '100k' | 'full' | 'custom';

// 楼层偏好
export type FloorPreference = 'low' | 'mid' | 'high' | 'top' | 'bottom';

// 装修状况
export type Decoration = 'rough' | 'simple' | 'fine' | 'move_in';

// 客户
export interface Customer {
  id: string;
  name: string;
  phone: string;
  wechat?: string;
  profession: string;          // 职业（保留）
  requirement: string;          // 需求描述（保留）
  source: string;               // 来源渠道
  tags: string[];               // 标签
  stage: CustomerStage;         // 客户阶段
  notes: string;                // 备注

  // 房地产专属字段
  productType: ProductType | '';           // 产品类型
  purchasePurpose: PurchasePurpose | '';   // 购房性质
  customerPositioning: CustomerPositioning | ''; // 客户定位
  deliveryStatus: DeliveryStatus | '';     // 交房状态
  roomType: RoomType | '';                 // 房型
  buildingType: BuildingType | '';         // 建筑形态
  downPayment: DownPayment | '';           // 首付预算
  downPaymentCustom: string;               // 首付预算自定义金额
  areaPreference: AreaPreference | '';     // 面积偏好
  floorPreference: FloorPreference | '';   // 楼层偏好
  decoration: Decoration | '';             // 装修状况
  needSchool: boolean;                     // 是否需要学区
  nextVisitDate?: Date;                    // 下次看房时间

  createdAt: Date;
  updatedAt: Date;
}

// 跟进记录
export interface FollowUp {
  id: string;
  customerId: string;
  method: FollowUpMethod;
  content: string;
  nextPlan: string;
  nextDate?: Date;
  createdAt: Date;
}

// 新增客户表单数据
export type CustomerFormData = Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>;

// 新增跟进表单数据
export type FollowUpFormData = Omit<FollowUp, 'id' | 'createdAt'>;

// ========== 映射表 ==========

export const STAGE_LABELS: Record<CustomerStage, string> = {
  a_high: 'A 高意向',
  b_low: 'B 低意向',
  c_none: 'C 无意向',
  lost: '已流失',
  deal: '已成交',
};

export const STAGE_COLORS: Record<CustomerStage, string> = {
  a_high: 'bg-red-100 text-red-700',
  b_low: 'bg-amber-100 text-amber-700',
  c_none: 'bg-blue-100 text-blue-700',
  lost: 'bg-gray-100 text-gray-500',
  deal: 'bg-green-100 text-green-700',
};

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  high_rise: '高层',
  villa: '别墅',
  commercial: '商业',
  garden_house: '洋房',
};

export const PURCHASE_PURPOSE_LABELS: Record<PurchasePurpose, string> = {
  self_live: '自住',
  invest: '投资',
};

export const CUSTOMER_POSITIONING_LABELS: Record<CustomerPositioning, string> = {
  rigid: '刚需',
  rigid_improve: '刚改',
  improve: '改善',
};

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  ready: '现房',
  off_plan: '期房',
};

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  two: '两房',
  three: '三房',
  four: '四房',
  five_plus: '五房及以上',
};

export const BUILDING_TYPE_LABELS: Record<BuildingType, string> = {
  fourth_gen: '四代住宅',
  traditional: '传统住宅',
  skip_floor: '跃层住宅',
};

export const AREA_LABELS: Record<AreaPreference, string> = {
  '80': '80㎡',
  '100': '100㎡',
  '120': '120㎡',
  '140_plus': '140㎡及以上',
};

export const DOWN_PAYMENT_LABELS: Record<DownPayment, string> = {
  low: '低首付',
  '100k': '10万',
  full: '全款',
  custom: '自定义',
};

export const FLOOR_PREFERENCE_LABELS: Record<FloorPreference, string> = {
  low: '低楼层',
  mid: '中楼层',
  high: '高楼层',
  top: '顶楼',
  bottom: '底楼',
};

export const DECORATION_LABELS: Record<Decoration, string> = {
  rough: '毛坯',
  simple: '简装',
  fine: '精装',
  move_in: '拎包入住',
};

export const METHOD_LABELS: Record<FollowUpMethod, string> = {
  phone: '📞 电话',
  wechat: '💬 微信',
  meeting: '🤝 见面',
  other: '📝 其他',
};

export const METHOD_COLORS: Record<FollowUpMethod, string> = {
  phone: 'bg-blue-50 text-blue-600',
  wechat: 'bg-green-50 text-green-600',
  meeting: 'bg-purple-50 text-purple-600',
  other: 'bg-gray-50 text-gray-500',
};

// 来源渠道
export const SOURCES = [
  '微信', '转介绍', '线下活动', '电话咨询',
  '线上广告', '朋友圈', '抖音', '售楼处来访',
  '中介带看', '其他',
];
