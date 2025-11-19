import { Search } from 'lucide-react';

interface ProductSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export default function ProductSearch({ searchTerm, onSearchChange }: ProductSearchProps) {
  return (
    <div style={{ position: 'relative', maxWidth: 420 }}>
      <Search
        style={{
          position: 'absolute',
          left: 12,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 16,
          height: 16,
          color: 'var(--color-text-muted)',
        }}
      />
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search products by name, SKU, or barcode..."
        className="input"
        style={{ paddingLeft: 36, borderRadius: '999px' }}
      />
    </div>
  );
}
