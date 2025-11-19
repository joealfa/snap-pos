import { useState, useRef } from 'react';
import { Modal } from './Modal';
import { CreditCard, Smartphone, Banknote, PhilippinePeso } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface PaymentModalProps {
  open: boolean;
  totalAmount: number;
  onClose: () => void;
  onConfirm: (payment: PaymentData) => void;
}

export interface PaymentData {
  amount: number;
  paymentMethod: number; // 0=Cash, 1=Credit, 2=Debit, 3=Mobile
  transactionReference: string | null;
  cashTendered?: number;
  change?: number;
}

type PaymentTab = 'cash' | 'card' | 'mobile';

export function PaymentModal({ open, totalAmount, onClose, onConfirm }: PaymentModalProps) {
  const [activeTab, setActiveTab] = useState<PaymentTab>('cash');
  const [cashTendered, setCashTendered] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [mobileReference, setMobileReference] = useState('');
  const [cardType, setCardType] = useState<'credit' | 'debit'>('credit');

  const cashInputRef = useRef<HTMLInputElement>(null);

  const cashTenderedNum = parseFloat(cashTendered) || 0;
  const change = cashTenderedNum - totalAmount;
  const isValidCashPayment = cashTenderedNum >= totalAmount;

  const isValidCardPayment =
    cardNumber.replace(/\s/g, '').length >= 13 &&
    cardholderName.trim().length > 0 &&
    expiryDate.length === 5 &&
    cvv.length >= 3;

  const isValidMobilePayment = mobileReference.trim().length > 0;

  const handleConfirm = () => {
    if (activeTab === 'cash' && isValidCashPayment) {
      onConfirm({
        amount: totalAmount,
        paymentMethod: 0, // Cash
        transactionReference: null,
        cashTendered: cashTenderedNum,
        change: change,
      });
    } else if (activeTab === 'card' && isValidCardPayment) {
      onConfirm({
        amount: totalAmount,
        paymentMethod: cardType === 'credit' ? 1 : 2, // CreditCard or DebitCard
        transactionReference: `CARD-${cardNumber.slice(-4)}`,
      });
    } else if (activeTab === 'mobile' && isValidMobilePayment) {
      onConfirm({
        amount: totalAmount,
        paymentMethod: 3, // MobilePayment
        transactionReference: mobileReference,
      });
    }
  };

  const handleQuickCash = (amount: number) => {
    setCashTendered(amount.toString());
    cashInputRef.current?.focus();
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ');
  };

  const handleCardNumberChange = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    if (/^\d*$/.test(cleaned) && cleaned.length <= 16) {
      setCardNumber(formatCardNumber(cleaned));
    }
  };

  const handleExpiryDateChange = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 4) {
      if (cleaned.length >= 2) {
        setExpiryDate(`${cleaned.slice(0, 2)}/${cleaned.slice(2)}`);
      } else {
        setExpiryDate(cleaned);
      }
    }
  };

  const handleCvvChange = (value: string) => {
    if (/^\d*$/.test(value) && value.length <= 4) {
      setCvv(value);
    }
  };

  const quickCashAmounts = [
    totalAmount,
    Math.ceil(totalAmount / 10) * 10, // Round up to nearest 10
    Math.ceil(totalAmount / 20) * 20, // Round up to nearest 20
    Math.ceil(totalAmount / 50) * 50, // Round up to nearest 50
  ].filter((val, idx, arr) => arr.indexOf(val) === idx); // Remove duplicates

  const footer = (
    <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end' }}>
      <button className="btn outline" onClick={onClose}>
        Cancel
      </button>
      <button
        className="btn"
        onClick={handleConfirm}
        disabled={
          (activeTab === 'cash' && !isValidCashPayment) ||
          (activeTab === 'card' && !isValidCardPayment) ||
          (activeTab === 'mobile' && !isValidMobilePayment)
        }
      >
        Complete Payment
      </button>
    </div>
  );

  return (
    <Modal open={open} onClose={onClose} title="Process Payment" footer={footer}>
      <div style={{ minWidth: 450 }}>
        {/* Amount Display */}
        <div
          className="card"
          style={{
            padding: '1.25rem',
            marginBottom: '1.5rem',
            background: 'var(--color-surface)',
            borderColor: 'var(--color-primary)',
          }}
        >
          <div className="text-sm text-muted mb-1">Total Amount</div>
          <div
            className="text-primary font-bold"
            style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}
          >
            <PhilippinePeso style={{ width: 28, height: 28 }} />
            {formatCurrency(totalAmount)}
          </div>
        </div>

        {/* Payment Method Tabs */}
        <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.5rem' }}>
          <button
            className={`btn ${activeTab === 'cash' ? '' : 'outline'}`}
            onClick={() => setActiveTab('cash')}
            style={{ flex: 1 }}
          >
            <Banknote style={{ width: 18, height: 18 }} />
            Cash
          </button>
          <button
            className={`btn ${activeTab === 'card' ? '' : 'outline'}`}
            onClick={() => setActiveTab('card')}
            style={{ flex: 1 }}
          >
            <CreditCard style={{ width: 18, height: 18 }} />
            Card
          </button>
          <button
            className={`btn ${activeTab === 'mobile' ? '' : 'outline'}`}
            onClick={() => setActiveTab('mobile')}
            style={{ flex: 1 }}
          >
            <Smartphone style={{ width: 18, height: 18 }} />
            Mobile
          </button>
        </div>

        {/* Cash Payment Tab */}
        {activeTab === 'cash' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="text-sm font-medium mb-2" style={{ display: 'block' }}>
                Cash Tendered
              </label>
              <input
                ref={cashInputRef}
                type="number"
                step="0.01"
                min={totalAmount}
                value={cashTendered}
                onChange={(e) => setCashTendered(e.target.value)}
                placeholder="Enter amount received"
                className="input"
                style={{ width: '100%' }}
                autoFocus
              />
            </div>

            {/* Quick Cash Buttons */}
            <div>
              <div className="text-sm text-muted mb-2">Quick Select</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '.5rem' }}>
                {quickCashAmounts.map((amount) => (
                  <button
                    key={amount}
                    className="btn outline"
                    onClick={() => handleQuickCash(amount)}
                    style={{ fontSize: '.875rem' }}
                  >
                    {formatCurrency(amount)}
                  </button>
                ))}
              </div>
            </div>

            {/* Change Calculation */}
            {cashTenderedNum > 0 && (
              <div
                className="card"
                style={{
                  padding: '1rem',
                  background: isValidCashPayment
                    ? 'var(--color-success-bg)'
                    : 'var(--color-danger-bg)',
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">
                    {isValidCashPayment ? 'Change Due' : 'Insufficient Amount'}
                  </span>
                  <span
                    className="font-bold"
                    style={{
                      fontSize: '1.25rem',
                      color: isValidCashPayment
                        ? 'var(--color-success-text)'
                        : 'var(--color-danger-text)',
                    }}
                  >
                    {isValidCashPayment ? formatCurrency(change) : formatCurrency(Math.abs(change))}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Card Payment Tab */}
        {activeTab === 'card' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Card Type */}
            <div>
              <label className="text-sm font-medium mb-2" style={{ display: 'block' }}>
                Card Type
              </label>
              <div style={{ display: 'flex', gap: '.5rem' }}>
                <button
                  className={`btn ${cardType === 'credit' ? '' : 'outline'}`}
                  onClick={() => setCardType('credit')}
                  style={{ flex: 1 }}
                >
                  Credit Card
                </button>
                <button
                  className={`btn ${cardType === 'debit' ? '' : 'outline'}`}
                  onClick={() => setCardType('debit')}
                  style={{ flex: 1 }}
                >
                  Debit Card
                </button>
              </div>
            </div>

            {/* Card Number */}
            <div>
              <label className="text-sm font-medium mb-2" style={{ display: 'block' }}>
                Card Number
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => handleCardNumberChange(e.target.value)}
                placeholder="1234 5678 9012 3456"
                className="input"
                style={{ width: '100%', fontFamily: 'monospace' }}
                maxLength={19}
              />
            </div>

            {/* Cardholder Name */}
            <div>
              <label className="text-sm font-medium mb-2" style={{ display: 'block' }}>
                Cardholder Name
              </label>
              <input
                type="text"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value.toUpperCase())}
                placeholder="JOHN DOE"
                className="input"
                style={{ width: '100%' }}
              />
            </div>

            {/* Expiry and CVV */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="text-sm font-medium mb-2" style={{ display: 'block' }}>
                  Expiry Date
                </label>
                <input
                  type="text"
                  value={expiryDate}
                  onChange={(e) => handleExpiryDateChange(e.target.value)}
                  placeholder="MM/YY"
                  className="input"
                  style={{ width: '100%', fontFamily: 'monospace' }}
                  maxLength={5}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2" style={{ display: 'block' }}>
                  CVV
                </label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => handleCvvChange(e.target.value)}
                  placeholder="123"
                  className="input"
                  style={{ width: '100%', fontFamily: 'monospace' }}
                  maxLength={4}
                />
              </div>
            </div>
          </div>
        )}

        {/* Mobile Payment Tab */}
        {activeTab === 'mobile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="text-sm font-medium mb-2" style={{ display: 'block' }}>
                Transaction Reference
              </label>
              <input
                type="text"
                value={mobileReference}
                onChange={(e) => setMobileReference(e.target.value.toUpperCase())}
                placeholder="Enter reference number or ID"
                className="input"
                style={{ width: '100%', fontFamily: 'monospace' }}
              />
            </div>

            <div className="card" style={{ padding: '1rem', background: 'var(--color-surface)' }}>
              <div className="text-sm text-muted mb-2">Supported Payment Methods</div>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '.875rem' }}>
                <li>Apple Pay</li>
                <li>Google Pay</li>
                <li>PayPal</li>
                <li>Venmo</li>
                <li>Other mobile wallet apps</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
