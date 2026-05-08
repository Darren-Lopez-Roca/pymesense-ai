'use client'

import Link from 'next/link'
import { TrendingUp, Construction, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center space-x-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold">PymeSense AI</span>
          </Link>
        </div>

        {/* Info Card */}
        <Card>
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-warning/10">
              <Construction className="h-8 w-8 text-warning" />
            </div>
            <Badge variant="secondary" className="mx-auto mb-2">
              En desarrollo
            </Badge>
            <CardTitle className="text-2xl">Registro de Usuarios</CardTitle>
            <CardDescription>
              El sistema de registro estara disponible en la version de produccion.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground mb-6">
              Mientras tanto, puedes explorar todas las funcionalidades del dashboard en modo demo.
            </p>
            <Link href="/dashboard">
              <Button className="w-full gap-2">
                Ir al Dashboard Demo
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-sm text-muted-foreground">
              <Link href="/" className="text-primary hover:underline">
                Volver al inicio
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
