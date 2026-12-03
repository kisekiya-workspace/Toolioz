'use client';

import { useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { ToolSidebar } from '@/components/layout/ToolSidebar';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const immersiveEditor = ['/biodata', '/resume-builder'].some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <>
      {!immersiveEditor && <Navbar sidebarOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen((open) => !open)} />}
      <div className="flex min-w-0">
        {!immersiveEditor && sidebarOpen && <ToolSidebar key={pathname} pathname={pathname} />}
        <div className="min-w-0 flex-1">
          {!immersiveEditor && <Breadcrumbs />}
          <div id="main-content" tabIndex={-1} className="scroll-mt-16">{children}</div>
        </div>
      </div>
    </>
  );
}
