'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ReactNode, useState, useEffect } from 'react'
import {
  LayoutDashboard,
  Map,
  History,
  Smartphone,
  Shield,
  Radio,
  Menu,
  X,
  Users,
  LogOut,
  KeyRound,
  User as UserIcon,
  HeartPulse,
  ShieldAlert,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ChangePasswordModal } from '@/components/auth/ChangePasswordModal'

interface NavItem {
  href: string
  icon: React.ComponentType<{ className?: string }>
  label: string
  superadminOnly?: boolean
}

const baseNavItems: NavItem[] = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/map', icon: Map, label: 'Peta Monitoring' },
  { href: '/history', icon: History, label: 'Riwayat Lokasi' },
  { href: '/devices', icon: Smartphone, label: 'Perangkat' },
  { href: '/geofence', icon: Shield, label: 'Geofence' },
  { href: '/users', icon: Users, label: 'Petugas & Pengguna', superadminOnly: true },
]

function NavLink({
  href,
  icon: Icon,
  label,
  pathname,
  onNavigate,
}: {
  href: string
  icon: React.ComponentType<{ className?: string }>
  label: string
  pathname: string
  onNavigate?: () => void
}) {
  const isActive =
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
        isActive
          ? 'bg-blue-600 text-white shadow-xs'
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
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [currentUser, setCurrentUser] = useState<{
    id: number
    username: string
    name: string
    role: 'SUPERADMIN' | 'PERAWAT' | 'PENJAGA'
  } | null>(null)

  // Fetch logged in session
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch('/api/auth/me')
        if (res.ok) {
          const data = await res.json()
          setCurrentUser(data.user)
        } else if (res.status === 401) {
          router.push('/login')
        }
      } catch {
        // Fallback
      }
    }
    fetchMe()
  }, [router])

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
      router.refresh()
    } catch {
      router.push('/login')
    }
  }

  const isSuperAdmin = currentUser?.role === 'SUPERADMIN'
  const visibleNavItems = baseNavItems.filter(
    (item) => !item.superadminOnly || isSuperAdmin
  )

  const activeItem = visibleNavItems.find(
    (item) => pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
  )

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'SUPERADMIN':
        return 'Super Admin'
      case 'PERAWAT':
        return 'Perawat'
      case 'PENJAGA':
        return 'Penjaga'
      default:
        return 'Petugas'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Mobile Top Navigation Bar */}
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu navigasi"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">Pemantau Lokasi Lansia</p>
              <p className="text-[11px] text-slate-500 leading-tight">RPSLU Budhi Dharma</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentUser && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {currentUser.username}
            </span>
          )}
          {activeItem && (
            <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
              {activeItem.label}
            </span>
          )}
        </div>
      </header>

      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Desktop fixed, Mobile off-canvas drawer) */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out',
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo / Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
              <Radio className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white leading-none">Pemantau Lokasi Lansia</p>
              <p className="text-xs text-slate-500 mt-0.5">RPSLU Budhi Dharma</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            aria-label="Tutup menu navigasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          <p className="px-3 pb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Menu Utama
          </p>
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          ))}
        </nav>

        {/* User Profile & Actions Footer */}
        <div className="border-t border-slate-800 p-3 bg-slate-950/40">
          {currentUser ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 px-2 py-1.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600/20 text-blue-400 font-semibold text-xs border border-blue-500/30 shrink-0">
                  {currentUser.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-200 truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-blue-400 font-medium">
                    {getRoleLabel(currentUser.role)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1 pt-1 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  title="Ubah Password Akun"
                >
                  <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                  <span>Password</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                  title="Keluar dari Sistem"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs text-slate-500 px-2 py-1">
              <span>RPSLU Budhi Dharma</span>
              <span className="font-mono text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                v1.0.0
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  )
}
