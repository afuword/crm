import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, PlusCircle, ListChecks, Settings } from 'lucide-react';

const tabs = [
  { path: '/', label: '首页', icon: LayoutDashboard },
  { path: '/customers', label: '客户', icon: Users },
  { path: '/customers/new', label: '新增', icon: PlusCircle },
  { path: '/follow-ups', label: '跟进', icon: ListChecks },
  { path: '/settings', label: '设置', icon: Settings },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();

  // 不在客户详情/编辑页显示底部导航
  const hideNav = /^\/customers\/[^/]+/.test(location.pathname) && location.pathname !== '/customers/new';

  return (
    <div className="flex flex-col min-h-[100dvh]">
      {/* 主内容区 */}
      <main className={`flex-1 overflow-auto ${hideNav ? '' : 'pb-20'}`}>
        <Outlet />
      </main>

      {/* 底部导航 */}
      {!hideNav && (
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-gray-100 safe-bottom z-50">
          <div className="flex items-center justify-around h-16">
            {tabs.map((tab) => {
              const isActive = tab.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(tab.path);

              return (
                <button
                  key={tab.path}
                  onClick={() => navigate(tab.path)}
                  className={`flex flex-col items-center gap-1 px-3 py-2 min-w-[60px] transition-colors ${
                    isActive ? 'text-indigo-600' : 'text-gray-400'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
