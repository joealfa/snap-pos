import { useState } from 'react';
import { usePagedSales, useSales } from '../hooks/useSales';
import type { SaleDto } from '../api/v1/models';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Loader2,
  Receipt,
  PhilippinePeso,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function SalesPage() {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: pagedData, isLoading } = usePagedSales(pageNumber, pageSize);
  const sales = pagedData?.items ?? [];
  const totalCount = pagedData?.totalCount ?? 0;
  const totalPages = pagedData?.totalPages ?? 0;
  const hasNextPage = pagedData?.hasNextPage ?? false;
  const hasPreviousPage = pagedData?.hasPreviousPage ?? false;

  // Fetch all sales for summary statistics (you might want to add a separate summary endpoint in the future)
  const { data: allSales } = useSales();

  const getStatusVariant = (status: number) => {
    switch (status) {
      case 1: // Completed
        return 'success';
      case 2: // Cancelled
        return 'destructive';
      case 3: // Refunded
        return 'warning';
      default: // Pending
        return 'outline';
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 1:
        return 'Completed';
      case 2:
        return 'Cancelled';
      case 3:
        return 'Refunded';
      default:
        return 'Pending';
    }
  };

  const totalRevenue =
    allSales?.reduce((sum: number, sale: SaleDto) => {
      const status = sale.status ?? 0;
      const amount = sale.totalAmount ?? 0;
      return status === 1 ? sum + amount : sum;
    }, 0) ?? 0;

  const completedSales = allSales?.filter((sale: SaleDto) => (sale.status ?? 0) === 1).length || 0;

  const handlePreviousPage = () => {
    if (hasPreviousPage) {
      setPageNumber((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (hasNextPage) {
      setPageNumber((prev) => prev + 1);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPageNumber(1); // Reset to first page when changing page size
  };

  const startRecord = totalCount > 0 ? (pageNumber - 1) * pageSize + 1 : 0;
  const endRecord = Math.min(pageNumber * pageSize, totalCount);

  return (
    <div
      className="container mx-auto p-6 flex flex-col"
      style={{
        height: 'calc(100vh - 4rem)', // account for fixed header
        boxSizing: 'border-box',
        overflow: 'hidden',
        minHeight: 0,
      }}
    >
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Sales History</h1>
        <p className="text-muted-foreground">View and manage all your sales transactions</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-5 md:grid-cols-3 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Sales</p>
              <h3 className="text-2xl font-bold mt-2">{allSales?.length || 0}</h3>
            </div>
            <Receipt className="h-10 w-10 text-muted-foreground" />
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Completed</p>
              <h3 className="text-2xl font-bold mt-2">{completedSales}</h3>
            </div>
            <Calendar className="h-10 w-10 text-muted-foreground" />
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <h3 className="text-2xl font-bold mt-2">{formatCurrency(totalRevenue)}</h3>
            </div>
            <PhilippinePeso className="h-10 w-10 text-muted-foreground" />
          </div>
        </Card>
      </div>

      {/* Sales Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : sales && sales.length > 0 ? (
        <Card className="flex flex-col" style={{ height: '100%', minHeight: 0 }}>
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              overscrollBehavior: 'contain',
            }}
          >
            <Table compact style={{ tableLayout: 'fixed', width: '100%' }}>
              <colgroup>
                <col style={{ width: '18%' }} />
                <col style={{ width: '18%' }} />
                <col style={{ width: '18%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '18%' }} />
              </colgroup>
              <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                <TableRow>
                  <TableHead style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    Sale #
                  </TableHead>
                  <TableHead style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    Date
                  </TableHead>
                  <TableHead style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    Customer
                  </TableHead>
                  <TableHead
                    className="text-center"
                    style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
                  >
                    Items
                  </TableHead>
                  <TableHead
                    className="text-right"
                    style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}
                  >
                    Total
                  </TableHead>
                  <TableHead style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales?.map((sale: SaleDto) => (
                  <TableRow key={sale.id}>
                    <TableCell
                      className="font-medium"
                      style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}
                    >
                      {sale.saleNumber}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm" style={{ lineHeight: 1.2 }}>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {sale.saleDate ? formatDate(sale.saleDate) : '—'}
                      </div>
                    </TableCell>
                    <TableCell
                      style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}
                    >
                      {sale.customerName ?? (
                        <span className="text-muted-foreground italic">Walk-in Customer</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">{sale.saleItems?.length ?? 0}</TableCell>
                    <TableCell
                      className="text-right font-semibold"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {formatCurrency(sale.totalAmount ?? 0)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(sale.status ?? 0)}>
                        {getStatusText(sale.status ?? 0)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          <div className="border-t p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Rows per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                    className="input"
                    style={{ width: 'auto', padding: '.25rem .5rem', fontSize: '.875rem' }}
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <span className="text-sm text-muted-foreground">
                  {startRecord}-{endRecord} of {totalCount}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground mr-2">
                  Page {pageNumber} of {totalPages}
                </span>
                <button
                  onClick={handlePreviousPage}
                  disabled={!hasPreviousPage}
                  className="btn outline icon"
                  style={{ width: 32, height: 32, padding: 0 }}
                  aria-label="Previous page"
                >
                  <ChevronLeft style={{ width: 16, height: 16 }} />
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={!hasNextPage}
                  className="btn outline icon"
                  style={{ width: 32, height: 32, padding: 0 }}
                  aria-label="Next page"
                >
                  <ChevronRight style={{ width: 16, height: 16 }} />
                </button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <Receipt className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-1">No sales yet</h3>
            <p className="text-sm text-muted-foreground">
              Sales will appear here once you complete transactions
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
