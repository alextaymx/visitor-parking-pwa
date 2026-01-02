'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import {
  LayoutDashboard,
  Ticket,
  History,
  Users,
  Settings,
  ScanLine,
  Search,
  ParkingSquare,
  Receipt,
  BarChart3,
  LogOut,
  Car,
} from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
}

export function Sidebar() {
  const pathname = usePathname()
  const { profile, signOut, isAdmin, isResident, isGuard } = useAuth()

  const getNavItems = (): NavItem[] => {
    if (isAdmin) {
      return [
        { href: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { href: '/admin/users', label: 'Users', icon: <Users className="w-5 h-5" /> },
        { href: '/admin/slots', label: 'Parking Slots', icon: <ParkingSquare className="w-5 h-5" /> },
        { href: '/admin/charges', label: 'Charges', icon: <Receipt className="w-5 h-5" /> },
        { href: '/admin/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { href: '/admin/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ]
    }

    if (isGuard) {
      return [
        { href: '/guard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { href: '/guard/scan', label: 'Scan Pass', icon: <ScanLine className="w-5 h-5" /> },
        { href: '/guard/lookup', label: 'License Lookup', icon: <Search className="w-5 h-5" /> },
      ]
    }

    // Resident
    return [
      { href: '/resident', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
      { href: '/resident/passes', label: 'Parking Passes', icon: <Ticket className="w-5 h-5" /> },
      { href: '/resident/charges', label: 'My Charges', icon: <Receipt className="w-5 h-5" /> },
      { href: '/resident/history', label: 'History', icon: <History className="w-5 h-5" /> },
    ]
  }

  const navItems = getNavItems()

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center">
            <Car className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">VisitorPark</h1>
            <p className="text-xs text-gray-500 capitalize">{profile?.role} Portal</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/admin' && item.href !== '/guard' && item.href !== '/resident' && pathname.startsWith(item.href))
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              )}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-white">
              {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {profile?.full_name || 'User'}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {profile?.unit_number ? `Unit ${profile.unit_number}` : profile?.email}
            </p>
          </div>
        </div>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-3 w-full px-4 py-3 text-gray-400 hover:bg-gray-800 hover:text-red-400 rounded-lg transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
