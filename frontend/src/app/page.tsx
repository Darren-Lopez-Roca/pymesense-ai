'use client'

import Link from 'next/link'
import {
  TrendingUp,
  Package,
  BarChart3,
  Bell,
  Upload,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Shield,
  Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <nav className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">PymeSense AI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button>Ir al Dashboard</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container py-24 sm:py-32">
        <div className="mx-auto flex max-w-[980px] flex-col items-center gap-4 text-center">
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="mr-1 h-3 w-3" />
            Potenciado por IA
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Predice tus ventas con{' '}
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Inteligencia Artificial
            </span>
          </h1>
          <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
            Optimiza tu inventario, reduce perdidas y toma mejores decisiones
            para tu negocio con predicciones basadas en datos y Machine Learning.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Ver Demo
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline">
                Ver Caracteristicas
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container py-24">
        <div className="mx-auto mb-16 max-w-[800px] text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Todo lo que necesitas para gestionar tu negocio
          </h2>
          <p className="text-lg text-muted-foreground">
            Una plataforma completa para pymes que quieren tomar decisiones basadas en datos
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="relative overflow-hidden">
            <CardHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Importacion Facil</CardTitle>
              <CardDescription>
                Sube tus datos de ventas desde CSV o Excel. Sin configuracion compleja ni integraciones.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
                <BarChart3 className="h-6 w-6 text-success" />
              </div>
              <CardTitle>Predicciones con IA</CardTitle>
              <CardDescription>
                Modelos de Machine Learning analizan tus datos y predicen ventas futuras con alta precision.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
                <Bell className="h-6 w-6 text-warning" />
              </div>
              <CardTitle>Alertas Inteligentes</CardTitle>
              <CardDescription>
                Recibe notificaciones de stock bajo, oportunidades de venta y anomalias detectadas.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Gestion de Stock</CardTitle>
              <CardDescription>
                Optimiza tu inventario con recomendaciones automaticas basadas en patrones de demanda.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
                <Zap className="h-6 w-6 text-success" />
              </div>
              <CardTitle>Dashboard en Tiempo Real</CardTitle>
              <CardDescription>
                Visualiza KPIs, tendencias y metricas clave en un panel intuitivo y actualizado.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
                <Shield className="h-6 w-6 text-warning" />
              </div>
              <CardTitle>Seguro y Privado</CardTitle>
              <CardDescription>
                Tus datos estan protegidos. Cumplimos con RGPD y las mejores practicas de seguridad.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-y bg-muted/50 py-24">
        <div className="container">
          <div className="mx-auto max-w-[800px]">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
              Por que elegir PymeSense AI
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                'Reduce perdidas por exceso de stock',
                'Previene roturas de stock',
                'Mejora la planificacion de compras',
                'Visualizacion sencilla para no tecnicos',
                'Automatiza analisis complejos',
                'Integracion facil con tus datos actuales'
              ].map((benefit, index) => (
                <div key={index} className="flex items-center gap-3 rounded-lg border bg-background p-4">
                  <CheckCircle className="h-5 w-5 flex-shrink-0 text-success" />
                  <span className="text-sm font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24">
        <Card className="mx-auto max-w-[600px] text-center">
          <CardHeader>
            <CardTitle className="text-2xl">Explora todas las funcionalidades</CardTitle>
            <CardDescription>
              Accede al dashboard demo y descubre el poder de la IA para tu negocio.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Acceder al Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">PymeSense AI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            2024 PymeSense AI. Trabajo Fin de Grado.
          </p>
        </div>
      </footer>
    </div>
  )
}
