'use client'

import { useState } from 'react'
import { ShoppingCart, Calendar, TrendingUp, DollarSign, Search, Filter } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

// Generar datos de ventas demo
const generateSalesData = () => {
  const today = new Date()
  const sales = []
  const products = [
    { sku: 'ELEC-001', name: 'iPhone 15 Pro Max 256GB', price: 1399.00 },
    { sku: 'ELEC-002', name: 'Samsung Galaxy S24 Ultra', price: 1259.00 },
    { sku: 'ELEC-003', name: 'MacBook Air M3', price: 1299.00 },
    { sku: 'ELEC-005', name: 'AirPods Pro 2ª Gen', price: 279.00 },
    { sku: 'ACC-001', name: 'Cargador Inalámbrico Anker', price: 45.00 },
  ]

  // Generar últimas 50 ventas
  for (let i = 0; i < 50; i++) {
    const daysAgo = Math.floor(Math.random() * 30)
    const date = new Date(today)
    date.setDate(date.getDate() - daysAgo)

    const product = products[Math.floor(Math.random() * products.length)]
    const quantity = Math.floor(Math.random() * 5) + 1

    sales.push({
      id: 1000 + i,
      date: date.toISOString().split('T')[0],
      dateFormatted: date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      product_sku: product.sku,
      product_name: product.name,
      quantity,
      unit_price: product.price,
      total: quantity * product.price,
    })
  }

  // Ordenar por fecha descendente
  sales.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  // Datos para el gráfico de ventas diarias
  const dailySales: Record<string, number> = {}
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    dailySales[dateStr] = 0
  }

  sales.forEach(sale => {
    if (dailySales[sale.date] !== undefined) {
      dailySales[sale.date] += sale.total
    }
  })

  const chartData = Object.entries(dailySales).map(([date, total]) => ({
    date,
    dateFormatted: new Date(date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
    total: Math.round(total),
  }))

  // Stats
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0)
  const totalUnits = sales.reduce((sum, s) => sum + s.quantity, 0)
  const avgOrderValue = totalRevenue / sales.length

  return {
    sales,
    chartData,
    stats: {
      totalRevenue,
      totalUnits,
      totalOrders: sales.length,
      avgOrderValue,
    },
  }
}

const data = generateSalesData()

export default function SalesPage() {
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState('30')

  const filteredSales = data.sales.filter(
    (sale) =>
      sale.product_name.toLowerCase().includes(search.toLowerCase()) ||
      sale.product_sku.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Historial de Ventas</h1>
        <p className="text-muted-foreground">
          Analiza tus ventas y tendencias de los últimos 30 días
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.stats.totalRevenue)}</div>
            <div className="flex items-center text-xs text-green-600">
              <TrendingUp className="mr-1 h-3 w-3" />
              +15.3% vs período anterior
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pedidos</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">últimos 30 días</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unidades Vendidas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.totalUnits}</div>
            <p className="text-xs text-muted-foreground">productos vendidos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Medio</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.stats.avgOrderValue)}</div>
            <p className="text-xs text-muted-foreground">por pedido</p>
          </CardContent>
        </Card>
      </div>

      {/* Sales Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Evolución de Ventas</CardTitle>
              <CardDescription>Ingresos diarios de los últimos 30 días</CardDescription>
            </div>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 días</SelectItem>
                <SelectItem value="14">14 días</SelectItem>
                <SelectItem value="30">30 días</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.chartData.slice(-parseInt(period))}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="dateFormatted"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}€`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [formatCurrency(value), 'Ventas']}
                />
                <Bar
                  dataKey="total"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Sales Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Últimas Ventas</CardTitle>
              <CardDescription>Detalle de transacciones recientes</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar ventas..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 w-[250px]"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead className="text-center">Cantidad</TableHead>
                <TableHead className="text-right">Precio Unit.</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.slice(0, 15).map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-mono text-xs">#{sale.id}</TableCell>
                  <TableCell>{sale.dateFormatted}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{sale.product_name}</p>
                      <p className="text-xs text-muted-foreground">{sale.product_sku}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">{sale.quantity}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(sale.unit_price)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(sale.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
