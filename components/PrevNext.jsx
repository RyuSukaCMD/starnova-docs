'use client';

import { usePathname } from 'next/navigation';
import { neighbors } from '@/lib/nav.js';

export default function PrevNext() {
  const pathname = usePathname();
  const { prev, next } = neighbors(pathname);
  return (
    <nav className="prev-next">
      {prev ? (
        <a href={prev.href === '/' ? '/' : prev.href + '/'}>
          <span className="pn-dir">← Previous</span>
          <span className="pn-label">{prev.label}</span>
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a className={prev ? undefined : 'only-next'} href={next.href === '/' ? '/' : next.href + '/'}>
          <span className="pn-dir">Next →</span>
          <span className="pn-label">{next.label}</span>
        </a>
      ) : (
        <span />
      )}
    </nav>
  );
}
