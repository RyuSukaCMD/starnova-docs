'use client';

import { usePathname } from 'next/navigation';
import { NAV } from '@/lib/nav.js';

export default function SiteSidebar() {
  const pathname = usePathname().replace(/\/$/, '') || '/';
  return (
    <aside className="sidebar">
      {NAV.map((g) => (
        <div className="nav-group" key={g.group}>
          <p className="group-title">{g.group}</p>
          <ul>
            {g.items.map((it) => {
              const active = pathname === it.href;
              return (
                <li key={it.href}>
                  <a className={active ? 'active' : undefined} href={it.href === '/' ? '/' : it.href + '/'}>
                    {it.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </aside>
  );
}
