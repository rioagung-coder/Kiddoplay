import { BarChart3, BookOpenCheck, Compass, Gamepad2, Home } from 'lucide-react';
import { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  Icon: typeof Home;
}> = [
  { id: 'today', label: 'Hari Ini', Icon: Home },
  { id: 'arena', label: 'Arena Main', Icon: Gamepad2 },
  { id: 'ideas', label: 'Bank Ide', Icon: Compass },
  { id: 'milestone', label: 'Milestone', Icon: BookOpenCheck },
  { id: 'report', label: 'Laporan', Icon: BarChart3 },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#EAE2D3] pb-safe md:rounded-b-[2rem]"
    >
      <div className="grid grid-cols-5 h-16 items-center px-1">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap px-0.5 ${
                isActive ? 'text-[#2A9D8F]' : 'text-[#6B848E] hover:text-[#264653]'
              }`}
            >
              <div
                className={`px-2.5 py-1 rounded-xl transition-colors ${
                  isActive ? 'bg-[#E6F4F1]' : 'bg-transparent'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.4 : 1.9} />
              </div>
              <span
                className={`text-[10px] leading-none tracking-tight ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
