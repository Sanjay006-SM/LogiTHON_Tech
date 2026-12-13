import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import { TopNavbar } from './TopNavbar';
import { ChatbotWidget } from '../chatbot/ChatbotWidget';

const ENABLE_CHATBOT = import.meta.env.VITE_ENABLE_CHATBOT === 'true';

export const AppShell: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="designer-workspace flex min-h-screen bg-[#FAF8F5] text-[#1A1A1A]">
      <AppSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 px-4 pt-6 pb-24 md:px-8 md:pt-8 md:pb-24">
          <div className="mx-auto max-w-[1380px]">
            <Outlet />
          </div>
        </main>
      </div>
      {ENABLE_CHATBOT && <ChatbotWidget />}
    </div>
  );
};
