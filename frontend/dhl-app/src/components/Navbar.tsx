import { Link, useLocation } from 'react-router-dom'
import { Package, Truck, MapPin, History, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Navbar() {
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  
  const navItems = [
    { to: '/rates', label: 'Cotizar', icon: Package },
    { to: '/shipment', label: 'Envío', icon: Truck },
    { to: '/tracking', label: 'Tracking', icon: MapPin },
    { to: '/history', label: 'Historial', icon: History },
  ]

  const NavLink = ({ to, label, icon: Icon, mobile = false }: { to: string, label: string, icon: any, mobile?: boolean }) => {
    const isActive = pathname === to
    return (
      <Link
        to={to}
        onClick={() => mobile && setIsOpen(false)}
        className={`
          relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200
          ${mobile ? 'w-full justify-start' : ''}
          ${isActive 
            ? 'bg-red-50 text-red-600 shadow-md' 
            : 'text-slate-600 hover:bg-slate-50 hover:text-red-600'
          }
        `}
      >
        <Icon className="h-4 w-4" />
        {label}
        {isActive && !mobile && (
          <div className="absolute -bottom-1 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-red-500" />
        )}
      </Link>
    )
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/20 bg-white/80 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 text-xl font-bold">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-red-500 text-white shadow-lg">
            <Package className="h-5 w-5" />
          </div>
          <span className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
            DHL Express
          </span>
        </Link>
        
        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} {...item} />
          ))}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-50 md:hidden"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-white/20 bg-white/95 backdrop-blur-xl md:hidden">
          <nav className="container mx-auto flex flex-col gap-2 px-6 py-4">
            {navItems.map((item) => (
              <NavLink key={item.to} {...item} mobile />
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}