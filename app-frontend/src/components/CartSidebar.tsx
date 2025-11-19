import { useState } from 'react';
import { useCart } from '../hooks/useCart';
import { useCreateSale } from '../hooks/useSales';
import { ShoppingCart, Minus, Plus, X, Loader2, CreditCard } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { PaymentModal, type PaymentData } from './PaymentModal';

export default function CartSidebar() {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    subtotal,
    totalDiscount,
    tax,
    total,
  } = useCart();
  const createSale = useCreateSale();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const handleOpenPaymentModal = () => {
    if (items.length === 0) return;
    setShowPaymentModal(true);
  };

  const handleProcessPayment = async (paymentData: PaymentData) => {
    setIsProcessing(true);
    setShowPaymentModal(false);

    try {
      await createSale.mutateAsync({
        customerId: null,
        notes: paymentData.transactionReference
          ? `Payment Reference: ${paymentData.transactionReference}`
          : null,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          discountAmount: item.discountAmount,
        })),
        payments: [
          {
            amount: paymentData.amount,
            paymentMethod: paymentData.paymentMethod,
            transactionReference: paymentData.transactionReference,
          },
        ],
      });

      // Success feedback - don't restore stock (sale completed on server)
      clearCart(false);
    } catch (error) {
      console.error('Failed to complete sale:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <aside className="cart-container" style={{ width: '22rem' }}>
      <div className="cart-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
          <div
            style={{
              background: 'var(--color-primary)',
              color: '#fff',
              padding: '.5rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
            }}
          >
            <ShoppingCart style={{ width: 20, height: 20 }} />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Cart</h2>
        </div>
        {totalItems > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '.5rem',
              fontSize: '.7rem',
              fontWeight: 600,
              color: 'var(--color-text-muted)',
            }}
          >
            <span
              style={{
                background: 'var(--color-surface)',
                padding: '.25rem .5rem',
                borderRadius: '999px',
                boxShadow: 'var(--shadow-sm)',
                fontSize: '.65rem',
              }}
            >
              {totalItems}
            </span>
            <span>item{totalItems !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
      <div className="cart-items">
        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <ShoppingCart style={{ width: 42, height: 42, color: 'var(--color-text-muted)' }} />
            </div>
            <h3 className="text-lg font-semibold mb-1">Cart is empty</h3>
            <p className="text-sm text-muted">Add products to get started</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.productId} className="card interactive" style={{ padding: '.75rem' }}>
              <div className="flex justify-between items-start mb-2" style={{ gap: '.75rem' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 className="text-sm font-medium truncate" style={{ marginBottom: 2 }}>
                    {item.productName}
                  </h3>
                  <p className="text-xs text-muted" style={{ fontSize: 11 }}>
                    SKU: {item.productSku}
                  </p>
                </div>
                <button
                  className="btn ghost icon"
                  style={{ width: 24, height: 24, padding: 0 }}
                  onClick={() => removeItem(item.productId)}
                  aria-label="Remove item"
                >
                  <X style={{ width: 16, height: 16 }} />
                </button>
              </div>
              <div className="flex justify-between items-center" style={{ gap: '.5rem' }}>
                <div className="quantity-group">
                  <button
                    className="btn outline icon"
                    style={{ width: 32, height: 32, padding: 0 }}
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus style={{ width: 12, height: 12 }} />
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button
                    className="btn outline icon"
                    style={{ width: 32, height: 32, padding: 0 }}
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    <Plus style={{ width: 12, height: 12 }} />
                  </button>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p className="text-xs text-muted" style={{ fontSize: 11 }}>
                    {formatCurrency(item.unitPrice)} each
                  </p>
                  <p className="text-sm font-semibold" style={{ marginTop: 2 }}>
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {items.length > 0 && (
        <div className="cart-summary">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.35rem' }}>
            <div className="cart-line">
              <span className="text-muted">Subtotal</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="cart-line">
                <span className="text-muted">Discount</span>
                <span className="font-medium" style={{ color: 'var(--color-danger-text)' }}>
                  -{formatCurrency(totalDiscount)}
                </span>
              </div>
            )}
            <div className="cart-line">
              <span className="text-muted">Tax (10%)</span>
              <span className="font-medium">{formatCurrency(tax)}</span>
            </div>
            <div className="cart-total" style={{ marginTop: '.5rem' }}>
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
            <button className="btn lg" onClick={handleOpenPaymentModal} disabled={isProcessing}>
              {isProcessing ? (
                <>
                  <Loader2
                    style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }}
                  />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard style={{ width: 16, height: 16 }} />
                  Process Payment
                </>
              )}
            </button>
            <button className="btn outline" onClick={() => clearCart()} disabled={isProcessing}>
              Clear Cart
            </button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        open={showPaymentModal}
        totalAmount={total}
        onClose={() => setShowPaymentModal(false)}
        onConfirm={handleProcessPayment}
      />
    </aside>
  );
}
