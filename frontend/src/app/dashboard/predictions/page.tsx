'use client'

import { useEffect, useState } from 'react'
import { TrendingUp, RefreshCw, Target, BarChart3, Calendar, Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  ComposedChart,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

const demoProducts = [
  { id: 1, name: 'iPhone 15 Pro Max 256GB' },
  { id: 2, name: 'Samsung Galaxy S24 Ultra' },
  { id: 3, name: 'MacBook Air M3 13"' },
  { id: 4, name: 'iPad Air 2024 64GB' },
  { id: 5, name: 'AirPods Pro 2 Gen' },
  { id: 6, name: 'Sony WH-1000XM5' },
]

const generatePredictionData = (days: number) => {
  const today = new Date()
  const historicalData = []
  const predictionData = []

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

    const baseValue = 45 + Math.sin(i / 7) * 10
    const randomVariation = Math.random() * 15 - 7.5
    const weekendBoost = isWeekend ? 8 : 0

    historicalData.push({
      date: date.toISOString().split('T')[0],
      dateFormatted: date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      actual: Math.max(20, Math.round(baseValue + randomVariation + weekendBoost)),
      type: 'historical',
    })
  }

  for (let i = 1; i <= days; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

    const baseValue = 52 + i * 0.5 + Math.sin(i / 7) * 8
    const weekendBoost = isWeekend ? 10 : 0
    const predicted = Math.round(baseValue + weekendBoost)

    predictionData.push({
      date: date.toISOString().split('T')[0],
      dateFormatted: date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
      predicted,
      lowerBound: Math.round(predicted * 0.85),
      upperBound: Math.round(predicted * 1.15),
      type: 'prediction',
    })
  }

  const combinedData = [
    ...historicalData.slice(-14).map(d => ({
      ...d,
      predicted: null,
      lowerBound: null,
      upperBound: null,
    })),
    ...predictionData.map(d => ({
      ...d,
      actual: null,
    })),
  ]

  const totalPredicted = predictionData.reduce((sum, d) => sum + d.predicted, 0)
  const avgPredicted = totalPredicted / days

  const anomalies = [
    { date: '2025-04-15', quantity: 89, z_score: 2.8, type: 'high' as const },
    { date: '2025-04-22', quantity: 12, z_score: -2.5, type: 'low' as const },
    { date: '2025-05-01', quantity: 95, z_score: 3.1, type: 'high' as const },
  ]

  return {
    historical: historicalData,
    predictions: predictionData,
    combined: combinedData,
    totalPredicted,
    avgPredicted,
    anomalies,
    metrics: {
      mae: 3.2,
      rmse: 4.1,
      mape: 8.5,
      model: 'Random Forest',
      accuracy: 94.2,
    },
    trend: 'increasing' as const,
  }
}

export default function PredictionsPage() {
  const [selectedProduct, setSelectedProduct] = useState<string>('all')
  const [daysAhead, setDaysAhead] = useState<string>('30')
  const [data, setData] = useState<ReturnType<typeof generatePredictionData> | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    handleGeneratePredictions()
  }, [])

  const handleGeneratePredictions = () => {
    setLoading(true)
    setTimeout(() => {
      setData(generatePredictionData(parseInt(daysAhead)))
      setLoading(false)
    }, 800)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Predicciones de Ventas</h1>
        <p className="text-muted-foreground">
          Genera predicciones basadas en datos historicos usando Machine Learning
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuracion de Prediccion</CardTitle>
          <CardDescription>Selecciona el producto y el horizonte de prediccion</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Producto</label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un producto" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los productos</SelectItem>
                  {demoProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id.toString()}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Dias a predecir</label>
              <Select value={daysAhead} onValueChange={setDaysAhead}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 dias</SelectItem>
                  <SelectItem value="14">14 dias</SelectItem>
                  <SelectItem value="30">30 dias</SelectItem>
                  <SelectItem value="60">60 dias</SelectItem>
                  <SelectItem value="90">90 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={handleGeneratePredictions} disabled={loading} className="w-full gap-2">
                {loading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4" />
                )}
                Generar Prediccion
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Predicho</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.totalPredicted} uds</div>
                <p className="text-xs text-muted-foreground">
                  proximos {daysAhead} dias
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Precision del Modelo</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{data.metrics.accuracy}%</div>
                <p className="text-xs text-muted-foreground">
                  MAPE: {data.metrics.mape}%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Media Diaria</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.avgPredicted.toFixed(1)} uds</div>
                <p className="text-xs text-muted-foreground">
                  por dia estimado
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tendencia</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Creciente</div>
                <p className="text-xs text-muted-foreground">
                  +8.5% vs periodo anterior
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Ventas Historicas vs Prediccion</CardTitle>
                  <CardDescription>
                    Ultimos 14 dias de ventas reales y prediccion para los proximos {daysAhead} dias
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="gap-1">
                  <Zap className="h-3 w-3" />
                  {data.metrics.model}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.combined}>
                    <defs>
                      <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="dateFormatted"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      className="text-muted-foreground"
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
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
                        const label = name === 'actual' ? 'Ventas Reales' :
                                     name === 'predicted' ? 'Prediccion' :
                                     name === 'upperBound' ? 'Limite Superior' : 'Limite Inferior'
                        return [`${value} unidades`, label]
                      }}
                    />
                    <Legend
                      formatter={(value) =>
                        value === 'actual' ? 'Ventas Reales' :
                        value === 'predicted' ? 'Prediccion' :
                        value === 'upperBound' ? 'Intervalo Confianza' : ''
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="upperBound"
                      stroke="transparent"
                      fill="hsl(142, 76%, 36%)"
                      fillOpacity={0.1}
                      connectNulls={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="lowerBound"
                      stroke="transparent"
                      fill="white"
                      connectNulls={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="actual"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fill="url(#colorActual)"
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="hsl(142, 76%, 36%)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: 'hsl(142, 76%, 36%)', strokeWidth: 2, r: 4 }}
                      connectNulls={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Anomalias Detectadas</CardTitle>
                <CardDescription>
                  Dias con ventas inusualmente altas o bajas en datos historicos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.anomalies.map((anomaly, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div>
                        <p className="font-medium">
                          {new Date(anomaly.date).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {anomaly.quantity} unidades vendidas
                        </p>
                      </div>
                      <Badge variant={anomaly.type === 'high' ? 'default' : 'destructive'}>
                        {anomaly.type === 'high' ? 'Pico Alto' : 'Pico Bajo'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detalles del Modelo</CardTitle>
                <CardDescription>
                  Informacion tecnica sobre el modelo de prediccion
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Algoritmo</span>
                    <Badge variant="secondary">{data.metrics.model}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Error Absoluto Medio (MAE)</span>
                    <span className="font-medium">{data.metrics.mae} unidades</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">RMSE</span>
                    <span className="font-medium">{data.metrics.rmse} unidades</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">MAPE</span>
                    <span className="font-medium">{data.metrics.mape}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Precision General</span>
                    <span className="font-medium text-green-600">{data.metrics.accuracy}%</span>
                  </div>
                  <div className="pt-4 border-t">
                    <p className="text-xs text-muted-foreground">
                      El modelo utiliza <strong>Random Forest</strong> con features de series temporales:
                      lags (1, 7, 14 dias), medias moviles, dia de semana, y tendencia.
                      Entrenado con validacion cruzada temporal (5 splits).
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
