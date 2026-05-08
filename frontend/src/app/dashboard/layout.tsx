'use client'

import Sidebar from '@/components/Sidebar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

// Usuario de demostración (sin autenticación real)
const demoUser = {
  id: 1,
  email: 'demo@pymesense.ai',
  business_name: 'Mi Empresa Demo'
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const handleLogout = () => {
    // En producción, esto cerrará la sesión real
    window.location.href = '/'
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar onLogout={handleLogout} />
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/95 px-8 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div>
            <h1 className="text-lg font-semibold">
              Bienvenido, {demoUser.business_name}
            </h1>
            <p className="text-sm text-muted-foreground">{demoUser.email}</p>
          </div>
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {demoUser.business_name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </header>

        {/* Content */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
