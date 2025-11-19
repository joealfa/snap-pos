import {
  useProducts,
  useDeleteProduct,
  useCreateProduct,
  useUpdateProduct,
} from '../hooks/useProducts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { Plus, Edit, Trash2, Loader2, Package } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Modal } from '@/components/Modal';
import { useState } from 'react';
import type { ProductDto, CreateProductDto, UpdateProductDto } from '../api/v1/models';

export default function ProductsPage() {
  const { data: products, isLoading } = useProducts();
  const deleteProduct = useDeleteProduct();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    sku: '',
    price: '',
    stockQuantity: '',
    categoryName: '',
    description: '',
    isActive: true,
  });

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormState({
      name: '',
      sku: '',
      price: '',
      stockQuantity: '',
      categoryName: '',
      description: '',
      isActive: true,
    });
    setShowEditModal(true);
  };

  const openEditModal = (product: ProductDto) => {
    setEditingProduct(product);
    setFormState({
      name: product.name || '',
      sku: product.sku || '',
      price: product.price?.toString() || '',
      stockQuantity: product.stockQuantity?.toString() || '',
      categoryName: product.categoryName || '',
      description: product.description || '',
      isActive: !!product.isActive,
    });
    setShowEditModal(true);
  };

  const requestDelete = (id: string, name: string) => {
    setPendingDelete({ id, name });
    setShowDeleteModal(true);
  };

  const executeDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteProduct.mutateAsync(pendingDelete.id);
      setShowDeleteModal(false);
      setPendingDelete(null);
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const handleSave = async () => {
    // Build DTO payload (CreateProductDto / UpdateProductDto share same optional fields)
    const basePayload: Partial<CreateProductDto & UpdateProductDto> = {
      name: formState.name || undefined,
      sku: formState.sku || undefined,
      price: formState.price ? parseFloat(formState.price) : undefined,
      stockQuantity: formState.stockQuantity ? parseInt(formState.stockQuantity) : undefined,
      description: formState.description ? formState.description : undefined,
      isActive: formState.isActive,
      // categoryId not supplied until category selection UI implemented
    };
    try {
      if (editingProduct?.id) {
        await updateProduct.mutateAsync({ id: editingProduct.id, data: basePayload });
      } else {
        await createProduct.mutateAsync(basePayload as CreateProductDto);
      }
      setShowEditModal(false);
      setEditingProduct(null);
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  return (
    <div
      className="container mx-auto p-6 flex flex-col"
      style={{
        // Create an internal vertical viewport independent of main overflow settings
        height: 'calc(100vh - 4rem)', // subtract fixed header height
        boxSizing: 'border-box',
        overflow: 'hidden', // prevent page scroll, we handle internal region scroll
        minHeight: 0,
      }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Products</h1>
          <p className="text-muted-foreground">Manage your product catalog and inventory</p>
        </div>
        <Button onClick={openCreateModal} size="lg">
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : products && products.length > 0 ? (
        <Card
          className="flex flex-col"
          style={{
            height: '100%',
            minHeight: 0,
          }}
        >
          {/* Scrollable table region */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              overscrollBehavior: 'contain',
            }}
            className="products-table-scroll"
          >
            <Table compact style={{ tableLayout: 'fixed', width: '100%' }}>
              <colgroup>
                {/* Product */}
                <col style={{ width: '30%' }} />
                {/* Category */}
                <col style={{ width: '15%' }} />
                {/* Price */}
                <col style={{ width: '10%' }} />
                {/* Stock */}
                <col style={{ width: '10%' }} />
                {/* Status */}
                <col style={{ width: '15%' }} />
                {/* Actions */}
                <col style={{ width: '20%' }} />
              </colgroup>
              <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                <TableRow>
                  <TableHead style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    Product
                  </TableHead>
                  <TableHead style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    Category
                  </TableHead>
                  <TableHead
                    className="text-right"
                    style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
                  >
                    Price
                  </TableHead>
                  <TableHead
                    className="text-right"
                    style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
                  >
                    Stock
                  </TableHead>
                  <TableHead style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    Status
                  </TableHead>
                  <TableHead
                    className="text-right"
                    style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
                  >
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products?.map((product: ProductDto) => (
                  <TableRow key={product.id}>
                    <TableCell style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                      <div>
                        <div className="font-medium" style={{ lineHeight: 1.2 }}>
                          {product.name}
                        </div>
                        <div className="text-sm text-muted-foreground" style={{ lineHeight: 1.15 }}>
                          SKU: {product.sku}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{product.categoryName}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(product.price ?? 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          (product.stockQuantity ?? 0) <= 10 ? 'text-destructive font-semibold' : ''
                        }
                      >
                        {product.stockQuantity ?? 0}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.isActive ? 'success' : 'outline'}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEditModal(product)}
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            requestDelete(String(product.id ?? ''), String(product.name ?? ''))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-1">No products yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Get started by adding your first product
            </p>
            <Button onClick={openCreateModal}>
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </div>
        </Card>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setPendingDelete(null);
        }}
        title="Delete Product"
        size="small"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteModal(false);
                setPendingDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                void executeDelete();
              }}
              disabled={deleteProduct.isPending}
            >
              {deleteProduct.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Are you sure you want to delete <strong>{pendingDelete?.name}</strong>? This action cannot
          be undone.
        </p>
      </Modal>

      {/* Create / Edit Modal */}
      <Modal
        open={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingProduct(null);
        }}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setShowEditModal(false);
                setEditingProduct(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                void handleSave();
              }}
              disabled={createProduct.isPending || updateProduct.isPending}
            >
              {(createProduct.isPending || updateProduct.isPending) && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}{' '}
              Save
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.85rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.35rem' }}>
            <label className="text-xs font-medium" htmlFor="p-name">
              Name
            </label>
            <input
              id="p-name"
              className="input"
              value={formState.name}
              onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
            />
          </div>
          <div style={{ display: 'flex', gap: '.85rem' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '.35rem' }}>
              <label className="text-xs font-medium" htmlFor="p-sku">
                SKU
              </label>
              <input
                id="p-sku"
                className="input"
                value={formState.sku}
                onChange={(e) => setFormState((s) => ({ ...s, sku: e.target.value }))}
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '.35rem' }}>
              <label className="text-xs font-medium" htmlFor="p-price">
                Price
              </label>
              <input
                id="p-price"
                type="number"
                step="0.01"
                className="input"
                value={formState.price}
                onChange={(e) => setFormState((s) => ({ ...s, price: e.target.value }))}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '.85rem' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '.35rem' }}>
              <label className="text-xs font-medium" htmlFor="p-stock">
                Stock
              </label>
              <input
                id="p-stock"
                type="number"
                className="input"
                value={formState.stockQuantity}
                onChange={(e) => setFormState((s) => ({ ...s, stockQuantity: e.target.value }))}
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '.35rem' }}>
              <label className="text-xs font-medium" htmlFor="p-category">
                Category
              </label>
              <input
                id="p-category"
                className="input"
                value={formState.categoryName}
                onChange={(e) => setFormState((s) => ({ ...s, categoryName: e.target.value }))}
              />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.35rem' }}>
            <label className="text-xs font-medium" htmlFor="p-description">
              Description
            </label>
            <textarea
              id="p-description"
              className="input"
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
            />
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '.5rem',
              fontSize: '.75rem',
              fontWeight: 500,
            }}
          >
            <input
              type="checkbox"
              checked={formState.isActive}
              onChange={(e) => setFormState((s) => ({ ...s, isActive: e.target.checked }))}
            />{' '}
            Active
          </label>
        </div>
      </Modal>
    </div>
  );
}
