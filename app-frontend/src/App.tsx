import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { QueryProvider } from './providers/QueryProvider';
import { CartProvider } from './hooks/useCart';
import PosPage from './pages/PosPage';
import ProductsPage from './pages/ProductsPage';
import SalesPage from '@/pages/SalesPage';
import { ShoppingCart, Package, Receipt, Store } from 'lucide-react';
import { cn } from './lib/utils';

function Navigation() {
  const location = useLocation();

  const navItems = [
    { to: '/', icon: Store, label: 'POS' },
    { to: '/products', icon: Package, label: 'Products' },
    { to: '/sales', icon: Receipt, label: 'Sales' },
  ];

  return (
    <header
      className="app-header"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40, height: '4rem' }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
          <Link
            to="/"
            style={{ display: 'flex', alignItems: 'center', gap: '.5rem', textDecoration: 'none' }}
          >
            <ShoppingCart style={{ width: 24, height: 24, color: 'var(--color-primary)' }} />
            <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>
              SnapPOS
            </span>
          </Link>
          <nav style={{ display: 'flex', gap: '.5rem' }} aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn('nav-link', isActive ? 'active' : '')}
                  style={{ padding: '.6rem 1rem' }}
                >
                  <Icon style={{ width: 16, height: 16 }} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <div style={{ fontSize: '.8rem', color: 'var(--color-text-muted)' }}>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </div>
      </div>
    </header>
  );
}

function App() {
  return (
    <QueryProvider>
      <CartProvider>
        <BrowserRouter>
          <Navigation />
          {/* Main application viewport below fixed nav */}
          <main
            style={{
              paddingTop: '4rem',
              height: '100vh',
              boxSizing: 'border-box',
              overflow: 'hidden',
              background: 'transparent',
            }}
          >
            {/* Route components should stretch to fill available height if they want */}
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Routes>
                <Route path="/" element={<PosPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/sales" element={<SalesPage />} />
              </Routes>
            </div>
          </main>
        </BrowserRouter>
      </CartProvider>
    </QueryProvider>
  );
}

export default App;
