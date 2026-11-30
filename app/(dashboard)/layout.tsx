'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'
import {
  LayoutDashboard,
  Map,
  History,
  Smartphone,
  Shield,
  Radio,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/map', icon: Map, label: 'Peta Monitoring' },
  { href: '/history', icon: History, label: 'Riwayat Lokasi' },
  { href: '/devices', icon: Smartphone, label: 'Perangkat' },
  { href: '/geofence', icon: Shield, label: 'Geofence' },
]

function NavLink({
  href,
  icon: Icon,
  label,
  pathname,
}: {
  href: string
  icon: React.ComponentType<{ className?: string }>
  label: string
  pathname: string
}) {
  const isActive =
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
        isActive
          ? 'bg-blue-600 text-white shadow-sm'
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </Link>
  )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-slate-900 border-r border-slate-800">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
              <Radio className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-md font-semibold text-white leading-none">GPS Tracker</p>
              <p className="text-sm text-slate-500 mt-0.5">IoT Monitor</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-0.5 px-3 py-4">
            <p className="px-3 pb-2 text-xs font-medium text-slate-600 uppercase tracking-wider">
              Menu
            </p>
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                icon={item.icon}
                label={item.label}
                pathname={pathname}
              />
            ))}
          </nav>

          {/* Footer */}
          <div className="border-t border-slate-800 p-4">
            <p className="text-xs text-slate-600 mt-1">v1.0.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="pl-64">
        <main className="min-h-screen p-8">{children}</main>
      </div>
    </div>
  )
}
