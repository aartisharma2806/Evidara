import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TopNav } from '@/components/layout/TopNav';
import { useSystemStatus } from '@/hooks/useSystemStatus';

export interface AppShellOutletContext {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  systemStatus: ReturnType<typeof useSystemStatus>;
}

export function AppShell() {
  const [searchQuery, setSearchQuery] = useState('');
  const systemStatus = useSystemStatus();

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F8] text-[#202C35]">
      <TopNav
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        backendState={systemStatus.backend.state}
        nlpState={systemStatus.nlp.state}
      />

      <main className="w-full min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto w-full max-w-[1380px]">
          <Outlet context={{ searchQuery, setSearchQuery, systemStatus }} />
        </div>
      </main>
    </div>
  );
}
