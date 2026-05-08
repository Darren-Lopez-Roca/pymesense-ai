'use client'

import { useState } from 'react'
import { Bell, TrendingUp, TrendingDown, Package, AlertTriangle, CheckCircle, Clock, DollarSign, Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency } from '@/lib/utils'

// Datos demo de recomendaciones
const recommendations = [
  {
    id: 1,
    type: 'restock',
    priority: 'critical',
    title: 'Reabastecer iPhone 15 Pro Max urgentemente',
    description: 'Stock actual: 3 unidades. Según la predicción de demanda, se agotará en 2 días. Se recomienda pedir al menos 25 unidades.',
    product: 'iPhone 15 Pro Max 256GB',
    impact: 'Evitar pérdida estimada de €34,975 en ventas',
    suggestedAction: 'Realizar pedido de 25 unidades',
    createdAt: '2025-05-08',
    status: 'pending',
  },
  {
    id: 2,
    type: 'restock',
    priority: 'high',
    title: 'Stock bajo en MacBook Air M3',
    description: 'Solo quedan 5 unidades y la demanda está en aumento. Tiempo estimado de agotamiento: 4 días.',
    product: 'MacBook Air M3 13"',
    impact: 'Evitar pérdida de €19,485 en ventas',
    suggestedAction: 'Realizar pedido de 15 unidades',
    createdAt: '2025-05-08',
    status: 'pending',
  },
  {
    id: 3,
    type: 'opportunity',
    priority: 'medium',
    title: 'Oportunidad de promoción en Auriculares Sony',
    description: 'Las ventas de Sony WH-1000XM5 han aumentado un 45% esta semana. Considerar promoción para maximizar ventas.',
    product: 'Sony WH-1000XM5',
    impact: 'Potencial incremento de €8,540 en ingresos',
    suggestedAction: 'Aplicar descuento del 10% por tiempo limitado',
    createdAt: '2025-05-07',
    status: 'pending',
  },
  {
    id: 4,
    type: 'pricing',
    priority: 'medium',
    title: 'Optimización de precio en Accesorios',
    description: 'El margen en cargadores Anker es del 104%. Hay espacio para ajustar precio y aumentar competitividad o margen.',
    product: 'Cargador Inalámbrico Anker 15W',
    impact: 'Incremento potencial de margen: €2.50/unidad',
    suggestedAction: 'Evaluar ajuste de precio de venta',
    createdAt: '2025-05-07',
    status: 'pending',
  },
  {
    id: 5,
    type: 'anomaly',
    priority: 'low',
    title: 'Anomalía detectada: Pico de ventas en iPad',
    description: 'El 1 de mayo se registraron 95 unidades vendidas, un 280% más que la media. Verificar si fue evento especial.',
    product: 'iPad Air 2024 64GB',
    impact: 'Información para planificación futura',
    suggestedAction: 'Documentar causa del pico para previsiones',
    createdAt: '2025-05-06',
    status: 'reviewed',
  },
  {
    id: 6,
    type: 'restock',
    priority: 'medium',
    title: 'Reabastecer AirPods Pro 2',
    description: 'Stock en nivel bajo (8 unidades) con alta rotación. Demanda estable de ~10 unidades/semana.',
    product: 'AirPods Pro 2ª Gen',
    impact: 'Mantener continuidad de ventas',
    suggestedAction: 'Realizar pedido de 30 unidades',
    createdAt: '2025-05-06',
    status: 'pending',
  },
]

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'restock':
      return <Package className="h-5 w-5" />
    case 'opportunity':
      return <TrendingUp className="h-5 w-5" />
    case 'pricing':
      return <DollarSign className="h-5 w-5" />
    case 'anomaly':
      return <AlertTriangle className="h-5 w-5" />
    default:
      return <Bell className="h-5 w-5" />
  }
}

const getTypeColor = (type: string) => {
  switch (type) {
    case 'restock':
      return 'bg-red-100 text-red-600'
    case 'opportunity':
      return 'bg-green-100 text-green-600'
    case 'pricing':
      return 'bg-blue-100 text-blue-600'
    case 'anomaly':
      return 'bg-yellow-100 text-yellow-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case 'critical':
      return <Badge variant="destructive">Crítico</Badge>
    case 'high':
      return <Badge variant="destructive" className="bg-orange-500">Alto</Badge>
    case 'medium':
      return <Badge variant="warning" className="bg-yellow-500 text-white">Medio</Badge>
    default:
      return <Badge variant="secondary">Bajo</Badge>
  }
}

export default function RecommendationsPage() {
  const [filter, setFilter] = useState('all')

  const filteredRecs = recommendations.filter(rec => {
    if (filter === 'all') return true
    return rec.type === filter
  })

  const pendingCount = recommendations.filter(r => r.status === 'pending').length
  const criticalCount = recommendations.filter(r => r.priority === 'critical').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recomendaciones de la IA</h1>
          <p className="text-muted-foreground">
            Acciones sugeridas basadas en el análisis de tus datos
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="destructive" className="gap-1">
            <Zap className="h-3 w-3" />
            {criticalCount} Críticas
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            {pendingCount} Pendientes
          </Badge>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-red-200 bg-red-50/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-700">Reabastecimiento</CardTitle>
            <Package className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">
              {recommendations.filter(r => r.type === 'restock').length}
            </div>
            <p className="text-xs text-red-600">productos necesitan stock</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Oportunidades</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              {recommendations.filter(r => r.type === 'opportunity').length}
            </div>
            <p className="text-xs text-green-600">oportunidades detectadas</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Precios</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              {recommendations.filter(r => r.type === 'pricing').length}
            </div>
            <p className="text-xs text-blue-600">ajustes sugeridos</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-yellow-700">Anomalías</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-700">
              {recommendations.filter(r => r.type === 'anomaly').length}
            </div>
            <p className="text-xs text-yellow-600">patrones inusuales</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Filter */}
      <Tabs defaultValue="all" onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">Todas ({recommendations.length})</TabsTrigger>
          <TabsTrigger value="restock">Reabastecimiento</TabsTrigger>
          <TabsTrigger value="opportunity">Oportunidades</TabsTrigger>
          <TabsTrigger value="pricing">Precios</TabsTrigger>
          <TabsTrigger value="anomaly">Anomalías</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Recommendations List */}
      <div className="space-y-4">
        {filteredRecs.map((rec) => (
          <Card key={rec.id} className={rec.status === 'reviewed' ? 'opacity-60' : ''}>
            <CardContent className="p-6">
              <div className="flex gap-4">
                {/* Icon */}
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${getTypeColor(rec.type)}`}>
                  {getTypeIcon(rec.type)}
                </div>

                {/* Content */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{rec.title}</h3>
                      <p className="text-sm text-muted-foreground">{rec.product}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getPriorityBadge(rec.priority)}
                      {rec.status === 'reviewed' && (
                        <Badge variant="secondary" className="gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Revisado
                        </Badge>
                      )}
                    </div>
                  </div>

                  <p className="text-sm">{rec.description}</p>

                  <div className="flex items-center gap-4 pt-2">
                    <div className="flex items-center gap-1 text-sm text-green-600">
                      <TrendingUp className="h-4 w-4" />
                      {rec.impact}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <div className="text-xs text-muted-foreground">
                      Sugerencia: <span className="font-medium">{rec.suggestedAction}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">Descartar</Button>
                      <Button size="sm">Aplicar</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
