import React, { useState, useEffect } from 'react';
import { useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { DeviceFrame } from './components/common/DeviceFrame';
import { DashboardView } from './components/dashboard/DashboardView';
import { WishlistView } from './components/wishlist/WishlistView';
import { FinanceTrackerView } from './components/finance/FinanceTrackerView';
import { AIAdvisorView } from './components/ai/AIAdvisorView';
import { StatisticsView } from './components/statistics/StatisticsView';
import { ProfileView } from './components/profile/ProfileView';
import { AddEditWishModal } from './components/wishlist/AddEditWishModal';
import { GoalDetailModal } from './components/wishlist/GoalDetailModal';
import { DepositModal } from './components/common/DepositModal';
import { AddTransactionModal } from './components/finance/AddTransactionModal';
import { AuthModal } from './components/auth/AuthModal';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { PinSetupModal } from './components/auth/PinSetupModal';
import { PinUnlockModal } from './components/auth/PinUnlockModal';
import { WishItem } from './types';

export const AppContent: React.FC = () => {
  const { isAuthenticated, activeTab, user } = useApp();

  // Modal States
  const [isAddWishOpen, setIsAddWishOpen] = useState(false);
  const [editingWishItem, setEditingWishItem] = useState<WishItem | null>(null);
  const [detailWishItem, setDetailWishItem] = useState<WishItem | null>(null);
  const [depositWishItem, setDepositWishItem] = useState<WishItem | null>(null);
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);

  // PIN States
  const [isAppUnlocked, setIsAppUnlocked] = useState(false);
  const [needsPinSetup, setNeedsPinSetup] = useState(false);

  useEffect(() => {
    if (user) {
      const savedPin = user.pin || localStorage.getItem(`wishplan_pin_${user.id}`);
      if (!savedPin) {
        setNeedsPinSetup(true);
        setIsAppUnlocked(false);
      } else {
        setNeedsPinSetup(false);
        // Do not auto-unlock if they just refreshed or opened app
      }
    } else {
      setIsAppUnlocked(false);
    }
  }, [user]);

  if (!isAuthenticated) {
    return (
      <DeviceFrame>
        <AuthModal />
      </DeviceFrame>
    );
  }

  // 1. Force PIN Setup if not set
  if (needsPinSetup) {
    return (
      <DeviceFrame>
        <PinSetupModal onComplete={() => {
          setNeedsPinSetup(false);
          setIsAppUnlocked(true);
        }} />
      </DeviceFrame>
    );
  }

  // 2. Require PIN Unlock if locked
  if (!isAppUnlocked) {
    return (
      <DeviceFrame>
        <PinUnlockModal onUnlock={() => setIsAppUnlocked(true)} />
      </DeviceFrame>
    );
  }

  if (user && user.monthlyIncome === 0) {
    return (
      <DeviceFrame>
        <OnboardingModal />
      </DeviceFrame>
    );
  }

  return (
    <DeviceFrame>
      <div className="min-h-full w-full max-w-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors overflow-x-hidden">
        
        {/* App Top Header */}
        <Header 
          onOpenAddWish={() => setIsAddWishOpen(true)}
          onOpenAddTransaction={() => setIsAddTransactionOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-6 overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <DashboardView
              onOpenAddWish={() => setIsAddWishOpen(true)}
              onOpenAddTransaction={() => setIsAddTransactionOpen(true)}
              onSelectWishDetail={(item) => setDetailWishItem(item)}
              onOpenDeposit={(item) => setDepositWishItem(item)}
            />
          )}

          {activeTab === 'wishlist' && (
            <WishlistView
              onOpenAdd={() => setIsAddWishOpen(true)}
              onSelectDetail={(item) => setDetailWishItem(item)}
              onOpenDeposit={(item) => setDepositWishItem(item)}
            />
          )}

          {activeTab === 'finance' && (
            <FinanceTrackerView
              onOpenAddTransaction={() => setIsAddTransactionOpen(true)}
            />
          )}

          {activeTab === 'ai' && <AIAdvisorView />}

          {activeTab === 'stats' && <StatisticsView />}

          {activeTab === 'profile' && <ProfileView />}
        </main>

        {/* Navigation Bar */}
        <BottomNav />

        {/* Modals */}
        {isAddWishOpen && (
          <AddEditWishModal
            item={null}
            onClose={() => setIsAddWishOpen(false)}
          />
        )}

        {editingWishItem && (
          <AddEditWishModal
            item={editingWishItem}
            onClose={() => setEditingWishItem(null)}
          />
        )}

        {detailWishItem && (
          <GoalDetailModal
            item={detailWishItem}
            onClose={() => setDetailWishItem(null)}
            onOpenDeposit={(item) => setDepositWishItem(item)}
            onOpenEdit={(item) => setEditingWishItem(item)}
          />
        )}

        {depositWishItem && (
          <DepositModal
            item={depositWishItem}
            onClose={() => setDepositWishItem(null)}
          />
        )}

        {isAddTransactionOpen && (
          <AddTransactionModal
            onClose={() => setIsAddTransactionOpen(false)}
          />
        )}

      </div>
    </DeviceFrame>
  );
};

export default function App() {
  return <AppContent />;
}
