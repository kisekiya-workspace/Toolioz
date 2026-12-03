import type { ReactNode } from 'react';
import ResumeWorkspaceNav from './ResumeWorkspaceNav';

export default function ResumeWorkspaceLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
    <ResumeWorkspaceNav />
    {children}
  </div>;
}
