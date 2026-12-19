'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { saveBrowseContext, type BrowseFacilityItem } from '@/app/_lib/browseContext';

interface PrefBrowseContextLinkProps {
  href: string;
  className?: string;
  label: string;
  items: BrowseFacilityItem[];
  children: ReactNode;
}

export default function PrefBrowseContextLink({
  href,
  className,
  label,
  items,
  children,
}: PrefBrowseContextLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => saveBrowseContext(label, items)}
    >
      {children}
    </Link>
  );
}
