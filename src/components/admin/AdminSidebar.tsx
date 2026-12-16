'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks';

const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { href: '/admin/visitors', label: 'Visitors', icon: 'visitors' },
  { href: '/admin/security', label: 'Security', icon: 'security' },
  { href: '/admin/users', label: 'Users', icon: 'users' },
  { href: '/admin/contact', label: 'Contact', icon: 'contact' },
  { href: '/admin/bookings', label: 'Meetings', icon: 'meetings' },
  { href: '/admin/blogs', label: 'Blogs', icon: 'blogs' },
  { href: '/admin/projects', label: 'Projects', icon: 'projects' },
  { href: '/admin/team', label: 'Team', icon: 'team' },
  { href: '/admin/testimonials', label: 'Testimonials', icon: 'testimonials' },
] as const;

function NavIcon({ name }: { name: (typeof menuItems)[number]['icon'] | 'logout' | 'close' }) {
  const common = {
    className: 'admin-nav-link__icon',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    viewBox: '0 0 24 24',
    'aria-hidden': true as const,
  };
  switch (name) {
    case 'dashboard':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h7v7H4V4zm9 0h7v5h-7V4zM4 13h7v7H4v-7zm9 3h7v4h-7v-4z" />
        </svg>
      );
    case 'visitors':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'security':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
        </svg>
      );
    case 'users':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1" />
          <circle cx="9.5" cy="8" r="3" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 19v-1a3.5 3.5 0 00-2.5-3.35M16 5.1a3 3 0 010 5.8" />
        </svg>
      );
    case 'contact':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16v12H4V6z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8 6 8-6" />
        </svg>
      );
    case 'meetings':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v4M16 3v4M3 11h18" />
        </svg>
      );
    case 'blogs':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 4h10l4 4v12H5V4z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 4v4h4M8 12h8M8 16h6" />
        </svg>
      );
    case 'projects':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h18v11H3V8zM8 8V6a2 2 0 012-2h4a2 2 0 012 2v2" />
        </svg>
      );
    case 'team':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 19a7 7 0 0114 0" />
        </svg>
      );
    case 'testimonials':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h6M7 12h4M5 5h14v10H12l-4 3v-3H5V5z" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 7V5a2 2 0 012-2h6a2 2 0 012 2v14a2 2 0 01-2 2h-6a2 2 0 01-2-2v-2M14 12H4m0 0l3-3m-3 3l3 3" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    default:
      return null;
  }
}

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({ isOpen = true, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const sidebar = (
    <div className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <div className="min-w-0">
          <p className="admin-sidebar__title">Admin</p>
          <p className="admin-sidebar__user">{user?.name ?? 'Signed in'}</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="admin-icon-btn lg:hidden" aria-label="Close menu">
            <NavIcon name="close" />
          </button>
        )}
      </div>
      <nav className="admin-sidebar__nav" aria-label="Admin">
        <ul className="admin-sidebar__list">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`admin-nav-link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="admin-sidebar__foot">
        <button
          type="button"
          className="admin-sidebar__logout"
          onClick={() => {
            logout();
            onClose?.();
          }}
        >
          <NavIcon name="logout" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="admin-aside-desktop">{sidebar}</aside>
      <aside className={`admin-aside-mobile${isOpen ? ' is-open' : ''}`} aria-hidden={!isOpen}>
        {sidebar}
      </aside>
      <div className="admin-aside-spacer" aria-hidden="true" />
    </>
  );
}
