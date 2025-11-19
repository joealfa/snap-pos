import { useState } from 'react';
import { useSearchProducts } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import CartSidebar from '../components/CartSidebar';
import ProductSearch from '../components/ProductSearch';
import { Loader2, Package2, PhilippinePeso, Tag } from 'lucide-react';
import type { ProductDto } from '../api/v1/models';

export default function PosPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: products, isLoading } = useSearchProducts(searchTerm);
  const { addItem } = useCart();

  const handleAddToCart = (product: ProductDto) => {
    if (
      !product.id ||
      !product.name ||
      !product.sku ||
      product.price === null ||
      product.price === undefined
    ) {
      return;
    }
    addItem({
      id: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
    });
  };

  return (
    <div className="flex" style={{ height: '100%', overflow: 'hidden' }}>
      {/* Left column: header + product list with its own scroll */}
      <div className="flex-1" style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div
          style={{
            padding: '1.25rem 0',
            borderBottom: '1px solid var(--color-border)',
            background: 'var(--color-bg)',
          }}
        >
          <div
            className="container"
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div>
              <h1
                className="gradient-heading text-2xl tracking-tight font-semibold"
                style={{ margin: 0 }}
              >
                Point of Sale
              </h1>
              <p className="text-sm text-muted" style={{ marginTop: '.4rem' }}>
                Search and add products to the cart to complete a sale
              </p>
            </div>
            <ProductSearch searchTerm={searchTerm} onSearchChange={setSearchTerm} />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div className="container" style={{ padding: '1.5rem 0 2rem' }}>
            {isLoading && (
              <div className="flex justify-center items-center py-24">
                <Loader2
                  style={{
                    width: 40,
                    height: 40,
                    color: 'var(--color-primary)',
                    animation: 'spin 1s linear infinite',
                  }}
                />
              </div>
            )}
            {!isLoading && products && products.length === 0 && searchTerm && (
              <div className="card" style={{ padding: '3.5rem 1rem', textAlign: 'center' }}>
                <Package2
                  style={{
                    width: 56,
                    height: 56,
                    color: 'var(--color-text-muted)',
                    margin: '0 auto 1.5rem',
                  }}
                />
                <h3 className="text-lg font-semibold mb-2">No products found</h3>
                <p className="text-sm text-muted" style={{ maxWidth: 360, margin: '0 auto' }}>
                  Try searching with a different term or adjust your filters
                </p>
              </div>
            )}
            <div
              style={{
                display: 'grid',
                gap: '1.25rem',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              }}
            >
              {products?.map((product: ProductDto) => {
                const lowStock = product.stockQuantity && product.stockQuantity <= 10;
                return (
                  <div
                    key={product.id}
                    className="card interactive fade-hover"
                    onClick={() => handleAddToCart(product)}
                    style={{ display: 'flex', flexDirection: 'column', padding: '1.1rem' }}
                  >
                    <div
                      className="flex justify-between items-start mb-3"
                      style={{ gap: '0.75rem' }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3
                          className="text-base font-semibold mb-1 line-clamp-2"
                          style={{ transition: 'var(--transition-fast)' }}
                        >
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-muted">
                          <Tag style={{ width: 12, height: 12 }} />
                          <span className="truncate" style={{ maxWidth: '100%' }}>
                            {product.sku}
                          </span>
                        </div>
                      </div>
                      <span className={`badge ${product.isActive ? 'success' : ''}`}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {product.description && (
                      <p className="text-xs text-muted mb-3 line-clamp-3" style={{ minHeight: 36 }}>
                        {product.description}
                      </p>
                    )}
                    <div
                      className="border-t pt-3 mt-auto flex justify-between items-end"
                      style={{ gap: '0.75rem' }}
                    >
                      <div>
                        <div
                          className="flex items-center font-bold text-primary"
                          style={{ fontSize: '1.25rem' }}
                        >
                          <PhilippinePeso style={{ width: 16, height: 16, marginRight: 4 }} />
                          {product.price?.toFixed(2)}
                        </div>
                        {product.categoryName && (
                          <p className="text-xs text-muted mt-1">{product.categoryName}</p>
                        )}
                      </div>
                      <div className="text-right" style={{ minWidth: 56 }}>
                        <div className="flex justify-end items-center gap-1 text-xs">
                          <Package2
                            style={{ width: 16, height: 16, color: 'var(--color-text-muted)' }}
                          />
                          <span className={lowStock ? 'text-danger font-semibold' : ''}>
                            {product.stockQuantity}
                          </span>
                        </div>
                        <p className="text-xs text-muted" style={{ fontSize: 10 }}>
                          in stock
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {/* Right column: Cart with its own internal scroll (already implemented inside component) */}
      <div style={{ height: '100%', borderLeft: '1px solid var(--color-border)' }}>
        <CartSidebar />
      </div>
    </div>
  );
}
