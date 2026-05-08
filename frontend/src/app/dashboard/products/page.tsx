'use client'

import { useState } from 'react'
import { Package, Search, Plus, MoreHorizontal, ArrowUpDown, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatCurrency } from '@/lib/utils'

// Datos de demostración para la página de productos
const demoProducts = [
  {
    id: 1,
    sku: 'ELEC-001',
    name: 'iPhone 15 Pro Max 256GB',
    category: 'Smartphones',
    price: 1399.00,
    cost: 1050.00,
    stock: 3,
    minStock: 15,
    status: 'critical',
    trend: 'up',
    salesLast30: 45,
  },
  {
    id: 2,
    sku: 'ELEC-002',
    name: 'Samsung Galaxy S24 Ultra',
    category: 'Smartphones',
    price: 1259.00,
    cost: 920.00,
    stock: 28,
    minStock: 20,
    status: 'ok',
    trend: 'up',
    salesLast30: 38,
  },
  {
    id: 3,
    sku: 'ELEC-003',
    name: 'MacBook Air M3 13"',
    category: 'Portátiles',
    price: 1299.00,
    cost: 980.00,
    stock: 5,
    minStock: 12,
    status: 'critical',
    trend: 'up',
    salesLast30: 22,
  },
  {
    id: 4,
    sku: 'ELEC-004',
    name: 'iPad Air 2024 64GB',
    category: 'Tablets',
    price: 699.00,
    cost: 520.00,
    stock: 35,
    minStock: 25,
    status: 'ok',
    trend: 'stable',
    salesLast30: 18,
  },
  {
    id: 5,
    sku: 'ELEC-005',
    name: 'AirPods Pro 2ª Gen',
    category: 'Audio',
    price: 279.00,
    cost: 180.00,
    stock: 8,
    minStock: 20,
    status: 'low',
    trend: 'up',
    salesLast30: 67,
  },
  {
    id: 6,
    sku: 'ELEC-006',
    name: 'Sony WH-1000XM5',
    category: 'Audio',
    price: 379.00,
    cost: 260.00,
    stock: 42,
    minStock: 15,
    status: 'ok',
    trend: 'up',
    salesLast30: 32,
  },
  {
    id: 7,
    sku: 'ELEC-007',
    name: 'Apple Watch Series 9',
    category: 'Wearables',
    price: 459.00,
    cost: 320.00,
    stock: 25,
    minStock: 18,
    status: 'ok',
    trend: 'stable',
    salesLast30: 28,
  },
  {
    id: 8,
    sku: 'ELEC-008',
    name: 'Samsung Galaxy Tab S9',
    category: 'Tablets',
    price: 849.00,
    cost: 620.00,
    stock: 12,
    minStock: 18,
    status: 'low',
    trend: 'down',
    salesLast30: 9,
  },
  {
    id: 9,
    sku: 'ACC-001',
    name: 'Cargador Inalámbrico Anker 15W',
    category: 'Accesorios',
    price: 45.00,
    cost: 22.00,
    stock: 156,
    minStock: 50,
    status: 'ok',
    trend: 'up',
    salesLast30: 94,
  },
  {
    id: 10,
    sku: 'ACC-002',
    name: 'Funda iPhone 15 Pro MagSafe',
    category: 'Accesorios',
    price: 59.00,
    cost: 28.00,
    stock: 89,
    minStock: 40,
    status: 'ok',
    trend: 'stable',
    salesLast30: 52,
  },
  {
    id: 11,
    sku: 'ELEC-009',
    name: 'Logitech MX Master 3S',
    category: 'Periféricos',
    price: 119.00,
    cost: 75.00,
    stock: 15,
    minStock: 20,
    status: 'low',
    trend: 'stable',
    salesLast30: 23,
  },
  {
    id: 12,
    sku: 'ELEC-010',
    name: 'Monitor LG UltraWide 34"',
    category: 'Monitores',
    price: 549.00,
    cost: 380.00,
    stock: 18,
    minStock: 10,
    status: 'ok',
    trend: 'up',
    salesLast30: 12,
  },
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'critical':
      return <Badge variant="destructive">Crítico</Badge>
    case 'low':
      return <Badge variant="warning" className="bg-orange-500/10 text-orange-600 border-orange-500/20">Bajo</Badge>
    default:
      return <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">OK</Badge>
  }
}

const getTrendIcon = (trend: string) => {
  switch (trend) {
    case 'up':
      return <TrendingUp className="h-4 w-4 text-green-500" />
    case 'down':
      return <TrendingDown className="h-4 w-4 text-red-500" />
    default:
      return <span className="h-4 w-4 text-muted-foreground">—</span>
  }
}

export default function ProductsPage() {
  const [search, setSearch] = useState('')

  const filteredProducts = demoProducts.filter(
    (product) =>
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase())
  )

  const totalProducts = demoProducts.length
  const lowStockCount = demoProducts.filter((p) => p.status === 'low' || p.status === 'critical').length
  const totalValue = demoProducts.reduce((sum, p) => sum + p.stock * p.cost, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Productos</h1>
          <p className="text-muted-foreground">Gestiona tu catálogo de productos e inventario</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Añadir Producto
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">en catálogo</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockCount}</div>
            <p className="text-xs text-destructive">requieren atención</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Inventario</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
            <p className="text-xs text-muted-foreground">coste total</p>
          </CardContent>
        </Card>
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Catálogo de Productos</CardTitle>
              <CardDescription>Lista completa de productos con información de stock</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar productos..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 w-[250px]"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">SKU</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-right">Precio</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                <TableHead className="text-center">Estado</TableHead>
                <TableHead className="text-center">Tendencia</TableHead>
                <TableHead className="text-right">Ventas (30d)</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-mono text-xs">{product.sku}</TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Progress
                        value={(product.stock / product.minStock) * 100}
                        className="h-2 w-16"
                      />
                      <span className="text-xs text-muted-foreground w-12">
                        {product.stock}/{product.minStock}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{getStatusBadge(product.status)}</TableCell>
                  <TableCell className="text-center">{getTrendIcon(product.trend)}</TableCell>
                  <TableCell className="text-right">{product.salesLast30}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Ver detalles</DropdownMenuItem>
                        <DropdownMenuItem>Editar producto</DropdownMenuItem>
                        <DropdownMenuItem>Ver predicción</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Eliminar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
