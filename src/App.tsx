import { useState } from 'react';
import { HudOverlay } from './components/HudOverlay';
import { StreetEventModal } from './components/StreetEventModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { BranchesModal } from './components/modals/BranchesModal';
import { FinanceModal } from './components/modals/FinanceModal';
import { InventoryMenuModal } from './components/modals/InventoryMenuModal';
import { StaffModal } from './components/modals/StaffModal';
import { UpgradesModal } from './components/modals/UpgradesModal';
import { WhatsAppModal } from './components/modals/WhatsAppModal';
import { useGameEngine } from './engine/useGameEngine';
import { AlexandriaScene } from './scene/AlexandriaScene';
import type { ModalTab } from './types/game';

export default function App() {
  const engine = useGameEngine();
  const { state, activeBranch } = engine;
  const [activeModal, setActiveModal] = useState<ModalTab>(null);

  const handleStartNew = (brandName: string) => {
    // Always force starting with Ful Cart (عربية الفول)
    engine.startGame('ful_cart', brandName);
    setActiveModal(null);
  };

  const handleContinue = () => {
    if (engine.continueSavedGame()) {
      setActiveModal(null);
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden select-none">
      {/* 3D Alexandria World */}
      <AlexandriaScene
        brandName={state.brandName}
        branch={activeBranch}
        hour={state.hour}
        viewingFloor={state.viewingFloor}
        customers={state.customers}
        isMatchActive={Boolean(state.activeMatch)}
        isBoostActive={state.boostActiveSec > 0}
        onOpenMysteryBox={engine.openMysteryBox}
      />

      {/* Welcome Screen */}
      {!state.started && (
        <WelcomeScreen
          engine={engine}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
        />
      )}

      {/* Main Game HUD */}
      {state.started && (
        <HudOverlay
          engine={engine}
          activeModal={activeModal}
          setActiveModal={setActiveModal}
        />
      )}

      {/* 6 Bottom Navigation Modals */}
      {state.started && activeModal === 'upgrades' && (
        <UpgradesModal engine={engine} onClose={() => setActiveModal(null)} />
      )}
      {state.started && activeModal === 'branches' && (
        <BranchesModal engine={engine} onClose={() => setActiveModal(null)} />
      )}
      {state.started && activeModal === 'staff' && (
        <StaffModal engine={engine} onClose={() => setActiveModal(null)} />
      )}
      {state.started && activeModal === 'inventory' && (
        <InventoryMenuModal engine={engine} onClose={() => setActiveModal(null)} />
      )}
      {state.started && activeModal === 'whatsapp' && (
        <WhatsAppModal engine={engine} onClose={() => setActiveModal(null)} />
      )}
      {state.started && activeModal === 'finance' && (
        <FinanceModal engine={engine} onClose={() => setActiveModal(null)} />
      )}

      {/* End-of-Day Handover Modal */}
      {state.started && state.showDayClosingModal && (
        <FinanceModal
          engine={engine}
          forceClosingTab
          onClose={() => engine.closeDayAndAdvance()}
        />
      )}

      {/* Interactive Street Event Modal */}
      {state.started && state.activeStreetEvent && (
        <StreetEventModal
          event={state.activeStreetEvent}
          cash={state.cash}
          onResolve={engine.resolveStreetEvent}
        />
      )}
    </div>
  );
}
