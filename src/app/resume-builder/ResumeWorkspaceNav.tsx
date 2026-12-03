'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

const pages = [
  { href: '/resume-builder', label: 'Build resume' },
  { href: '/resume-builder/ats-check', label: 'ATS check' },
];

export default function ResumeWorkspaceNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Resume workspace" className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-white px-4 py-2 dark:bg-zinc-950 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
        <ChevronLeft size={15} aria-hidden="true" /> Toolioz
      </Link>
      <div className="flex items-center gap-1">
        {pages.map(({ href, label }) => {
          const active = pathname === href;
          return <Link key={href} href={href} aria-current={active ? 'page' : undefined}
            className={`rounded-md px-2.5 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring ${active ? 'bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-100' : 'text-muted-foreground hover:text-foreground'}`}>
            {label}
          </Link>;
        })}
      </div>
      <ThemeToggle />
    </nav>
  );
}
