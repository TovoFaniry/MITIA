import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { Users, Package, ShoppingCart, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet.jsx'
import CustomersPage from './components/CustomersPage.jsx'
import CustomizationsPage from './components/CustomizationsPage.jsx'
import OrdersPage from './components/OrdersPage.jsx'
import Dashboard from './components/Dashboard.jsx'
import './App.css'

function Navigation() {
  const location = useLocation()
  
  const navItems = [
    { path: '/', label: 'Tableau de bord', icon: Menu },
    { path: '/customers', label: 'Clients', icon: Users },
    { path: '/customizations', label: 'Personnalisations', icon: Package },
    { path: '/orders', label: 'Commandes', icon: ShoppingCart },
  ]

  const NavContent = () => (
    <nav className="flex flex-col space-y-2">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = location.pathname === item.path
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex flex-col flex-grow pt-5 bg-card border-r overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-xl font-bold text-foreground">Gestion des Clients</h1>
          </div>
          <div className="mt-8 flex-grow flex flex-col px-4">
            <NavContent />
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        <div className="flex items-center justify-between p-4 bg-card border-b">
          <h1 className="text-lg font-bold text-foreground">Gestion des Clients</h1>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64">
              <div className="mt-8">
                <NavContent />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </>
  )
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Navigation />
        
        {/* Main Content */}
        <div className="md:pl-64">
          <main className="flex-1">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/customers" element={<CustomersPage />} />
                  <Route path="/customizations" element={<CustomizationsPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                </Routes>
              </div>
            </div>
          </main>
        </div>
      </div>
    </Router>
  )
}

export default App

