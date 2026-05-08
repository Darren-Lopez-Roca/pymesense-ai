'use client'

import { useEffect, useState } from 'react'
import { Package, ShoppingCart, AlertTriangle, TrendingUp, TrendingDown, BarChart3, Target } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@/lib/utils'
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from 'recharts'

const generateDemoData = () => {
  const today = new Date()
  const salesTrend = []
  const predictionData = []

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const baseValue = 1200 + (29 - i) * 15
    const randomVariation = Math.random() * 400 - 200
    const weekendBoost = isWeekend ? 300 : 0
    const totalSales = Math.max(800, baseValue + randomVariation + weekendBoost)
    const units = Math.round(totalSales / 25)

    salesTrend.push({
      date: date.toISOString().split('T')[0],
      dateFormatted: date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      total_sales: Math.round(totalSales),
      total_units: units,
    })
  }

  for (let i = 1; i <= 14; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const baseValue = 1650 + i * 12
    const weekendBoost = isWeekend ? 280 : 0
    const predicted = Math.round(baseValue + weekendBoost)

    predictionData.push({
      date: date.toISOString().split('T')[0],
      dateFormatted: date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      predicted,
      lowerBound: Math.round(predicted * 0.85),
      upperBound: Math.round(predicted * 1.15),
    })
  }

  const combinedChart = [
    ...salesTrend.slice(-7).map(d => ({
      ...d,
      type: 'real',
      predicted: null,
      lowerBound: null,
      upperBound: null,
    })),
    ...predictionData.slice(0, 7).map(d => ({
      ...d,
      type: 'prediction',
      total_sales: null,
      total_units: null,
    })),
  ]

  return {
    stats: {
      total_products: 156,
      total_sales: salesTrend.reduce((sum, d) => sum + d.total_sales, 0),
      total_units_sold: salesTrend.reduce((sum, d) => sum + d.total_units, 0),
      products_low_stock: 8,
      products_critical_stock: 3,
      active_recommendations: 12,
      prediction_accuracy: 94.2,
      predicted_next_week: predictionData.slice(0, 7).reduce((sum, d) => sum + d.predicted, 0),
    },
    sales_trend: salesTrend,
    prediction_data: predictionData,
    combined_chart: combinedChart,
    top_products: [
      { product_id: 1, product_name: 'Smartphone Samsung Galaxy A54', total_revenue: 12450, total_units: 45, percentage: 18.5 },
      { product_id: 2, product_name: 'Auriculares Sony WH-1000XM5', total_revenue: 8920, total_units: 32, percentage: 13.2 },
      { product_id: 3, product_name: 'Tablet iPad Air 2024', total_revenue: 7650, total_units: 15, percentage: 11.4 },
      { product_id: 4, product_name: 'Smartwatch Apple Watch SE', total_revenue: 6840, total_units: 28, percentage: 10.2 },
      { product_id: 5, product_name: 'Cargador Inalambrico Anker', total_revenue: 4230, total_units: 94, percentage: 6.3 },
    ],
    stock_alerts: [
      { product_id: 1, product_name: 'iPhone 15 Pro Max 256GB', current_stock: 3, min_stock: 15, days_until_stockout: 2, severity: 'critical' as const },
      { product_id: 2, product_name: 'MacBook Air M3', current_stock: 5, min_stock: 12, days_until_stockout: 4, severity: 'critical' as const },
      { product_id: 3, product_name: 'AirPods Pro 2', current_stock: 8, min_stock: 20, days_until_stockout: 6, severity: 'high' as const },
      { product_id: 4, product_name: 'Samsung Galaxy Tab S9', current_stock: 12, min_stock: 18, days_until_stockout: 9, severity: 'medium' as const },
      { product_id: 5, product_name: 'Logitech MX Master 3S', current_stock: 15, min_stock: 20, days_until_stockout: 12, severity: 'low' as const },
    ],
    recent_recommendations: [
      { id: 1, title: 'Reabastecer iPhone 15 Pro Max - Stock critico (3 unidades)', priority: 'critical', type: 'restock' },
      { id: 2, title: 'Aumentar pedido de MacBook Air M3 - Alta demanda detectada', priority: 'high', type: 'restock' },
      { id: 3, title: 'Oportunidad: Promocion en Auriculares Sony - Tendencia alcista', priority: 'medium', type: 'opportunity' },
      { id: 4, title: 'Revisar precio de Cargadores Anker - Margen optimizable', priority: 'low', type: 'pricing' },
    ],
  }
}

export default function DashboardPage() {
  const [data, setData] = useState<ReturnType<typeof generateDemoData> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setTimeout(() => {
      setData(generateDemoData())
      setLoading(false)
    }, 500)
  }, [])

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive'
      case 'high': return 'destructive'
      case 'medium': return 'warning'
      default: return 'secondary'
    }
  }

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ventas (30 dias)</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.stats.total_sales)}</div>
            <div className="flex items-center text-xs text-success">
              <TrendingUp className="mr-1 h-3 w-3" />
              +12.5% vs mes anterior
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prediccion (7 dias)</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.stats.predicted_next_week)}</div>
            <div className="flex items-center text-xs text-primary">
              <BarChart3 className="mr-1 h-3 w-3" />
              Precision: {data.stats.prediction_accuracy}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas de Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.stats.products_low_stock + data.stats.products_critical_stock}
            </div>
            <p className="text-xs text-destructive">
              {data.stats.products_critical_stock} productos criticos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productos Activos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.total_products}</div>
            <p className="text-xs text-muted-foreground">
              {data.stats.total_units_sold} unidades vendidas
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ventas Reales vs Prediccion</CardTitle>
          <CardDescription>Ultimos 7 dias de ventas y prediccion para los proximos 7 dias</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.combined_chart}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPrediction" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="dateFormatted"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  className="text-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}€`}
                  className="text-muted-foreground"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number, name: string) => {
                    if (value === null) return ['-', name]
                    const label = name === 'total_sales' ? 'Ventas Reales' : 'Prediccion'
                    return [`${formatCurrency(value)}`, label]
                  }}
                />
                <Legend
                  formatter={(value) => value === 'total_sales' ? 'Ventas Reales' : 'Prediccion'}
                />
                <Area
                  type="monotone"
                  dataKey="total_sales"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#colorSales)"
                  dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                  connectNulls={false}
                />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  stroke="hsl(142, 76%, 36%)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#colorPrediction)"
                  dot={{ fill: 'hsl(142, 76%, 36%)', strokeWidth: 2, r: 4 }}
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Productos Mas Vendidos</CardTitle>
            <CardDescription>Top 5 productos por ingresos (30 dias)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.top_products.map((product, index) => (
                <div key={product.product_id} className="flex items-center gap-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {index + 1}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{product.product_name}</p>
                    <p className="text-sm text-muted-foreground">{product.total_units} unidades</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{formatCurrency(product.total_revenue)}</p>
                    <p className="text-xs text-muted-foreground">{product.percentage.toFixed(1)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertas de Stock</CardTitle>
            <CardDescription>Productos que necesitan atencion inmediata</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.stock_alerts.map((alert) => (
                <div key={alert.product_id} className="flex items-center justify-between">
                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-medium leading-none">{alert.product_name}</p>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={(alert.current_stock / alert.min_stock) * 100}
                        className="h-2 w-24"
                      />
                      <span className="text-xs text-muted-foreground">
                        {alert.current_stock}/{alert.min_stock} uds
                      </span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <Badge variant={getSeverityVariant(alert.severity) as any}>
                      {alert.severity === 'critical' ? 'Critico' :
                       alert.severity === 'high' ? 'Alto' :
                       alert.severity === 'medium' ? 'Medio' : 'Bajo'}
                    </Badge>
                    {alert.days_until_stockout !== null && (
                      <p className="text-xs text-muted-foreground mt-1">
                        ~{alert.days_until_stockout} dias
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recomendaciones</CardTitle>
          <CardDescription>Acciones sugeridas basadas en el analisis de datos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.recent_recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors"
              >
                {rec.type === 'restock' ? (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                    <TrendingDown className="h-5 w-5 text-destructive" />
                  </div>
                ) : rec.type === 'opportunity' ? (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
                    <TrendingUp className="h-5 w-5 text-success" />
                  </div>
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <BarChart3 className="h-5 w-5 text-primary" />
                  </div>
                )}
                <span className="flex-1 text-sm">{rec.title}</span>
                <Badge variant={rec.priority === 'critical' || rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'warning' as any : 'secondary'}>
                  {rec.priority === 'critical' ? 'Critico' :
                   rec.priority === 'high' ? 'Alto' :
                   rec.priority === 'medium' ? 'Medio' : 'Bajo'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
