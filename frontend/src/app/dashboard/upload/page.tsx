'use client'

import { useState } from 'react'
import { Upload, CheckCircle, FileSpreadsheet, Download, FileText, AlertCircle, Info } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function UploadPage() {
  const [uploadResult, setUploadResult] = useState<{
    total_rows: number
    imported_rows: number
    errors: string[]
    warnings: string[]
  } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleUpload(file)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleUpload(file)
  }

  const handleUpload = async (file: File) => {
    setUploading(true)
    setProgress(0)

    // Simular proceso de subida con progreso
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 150))
      setProgress(i)
    }

    // Simular resultado de importación
    setUploadResult({
      total_rows: 1247,
      imported_rows: 1235,
      errors: [],
      warnings: [
        'Fila 89: Producto "SKU-OLD123" no encontrado, se creó automáticamente',
        'Fila 456: Fecha "15/01/2024" convertida a formato estándar',
      ],
    })
    setUploading(false)
  }

  const downloadTemplate = (type: 'products' | 'sales') => {
    let csv = ''
    let filename = ''

    if (type === 'products') {
      csv = `sku,nombre,categoria,stock_actual,stock_minimo,precio_venta,precio_coste
ELEC-001,iPhone 15 Pro Max 256GB,Smartphones,50,15,1399.00,1050.00
ELEC-002,Samsung Galaxy S24 Ultra,Smartphones,35,20,1259.00,920.00
ELEC-003,MacBook Air M3 13",Portátiles,20,12,1299.00,980.00
ACC-001,Cargador Inalámbrico Anker 15W,Accesorios,200,50,45.00,22.00`
      filename = 'plantilla_productos.csv'
    } else {
      csv = `fecha,sku_producto,cantidad,precio_unitario
2024-01-15,ELEC-001,5,1399.00
2024-01-15,ELEC-002,3,1259.00
2024-01-16,ACC-001,12,45.00
2024-01-17,ELEC-001,8,1399.00
2024-01-18,ELEC-003,2,1299.00`
      filename = 'plantilla_ventas.csv'
    }

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Importar Datos</h1>
        <p className="text-muted-foreground">
          Sube tus datos de productos y ventas para obtener predicciones y recomendaciones con IA
        </p>
      </div>

      {/* Upload Zone */}
      <Card>
        <CardHeader>
          <CardTitle>Subir Archivo</CardTitle>
          <CardDescription>
            Arrastra un archivo CSV o Excel, o haz clic para seleccionar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-lg p-12 text-center transition-colors
              ${isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}
              ${uploading ? 'pointer-events-none' : 'cursor-pointer'}
            `}
          >
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileSelect}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={uploading}
            />

            {uploading ? (
              <div className="space-y-4">
                <div className="animate-pulse">
                  <Upload className="h-12 w-12 mx-auto text-primary" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Procesando archivo...</p>
                  <Progress value={progress} className="w-48 mx-auto" />
                  <p className="text-xs text-muted-foreground">{progress}%</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-primary/10">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Arrastra tu archivo aquí</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    o haz clic para seleccionar
                  </p>
                </div>
                <div className="flex justify-center gap-2">
                  <Badge variant="secondary">.CSV</Badge>
                  <Badge variant="secondary">.XLSX</Badge>
                  <Badge variant="secondary">.XLS</Badge>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upload Result */}
      {uploadResult && (
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <CardTitle className="text-green-700">Importación Completada</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 mb-4">
              <div className="p-4 bg-white rounded-lg border">
                <p className="text-sm text-muted-foreground">Filas totales</p>
                <p className="text-2xl font-bold">{uploadResult.total_rows.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-green-100 rounded-lg border border-green-200">
                <p className="text-sm text-green-600">Filas importadas</p>
                <p className="text-2xl font-bold text-green-700">
                  {uploadResult.imported_rows.toLocaleString()}
                </p>
              </div>
            </div>

            {uploadResult.warnings.length > 0 && (
              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertTitle className="text-yellow-800">Advertencias</AlertTitle>
                <AlertDescription>
                  <ul className="mt-2 space-y-1 text-sm text-yellow-700">
                    {uploadResult.warnings.map((warning, index) => (
                      <li key={index}>• {warning}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Templates Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Plantilla de Productos</CardTitle>
            </div>
            <CardDescription>
              Importa tu catálogo de productos con stock y precios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground mb-4 font-mono bg-muted p-2 rounded">
              sku, nombre, categoria, stock_actual, stock_minimo, precio_venta, precio_coste
            </div>
            <Button variant="outline" onClick={() => downloadTemplate('products')} className="w-full gap-2">
              <Download className="h-4 w-4" />
              Descargar Plantilla
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Plantilla de Ventas</CardTitle>
            </div>
            <CardDescription>
              Importa tu histórico de ventas para predicciones
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground mb-4 font-mono bg-muted p-2 rounded">
              fecha, sku_producto, cantidad, precio_unitario
            </div>
            <Button variant="outline" onClick={() => downloadTemplate('sales')} className="w-full gap-2">
              <Download className="h-4 w-4" />
              Descargar Plantilla
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Tips */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle>Consejos para la Importación</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">Formato de datos</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Fechas: YYYY-MM-DD (ej: 2024-01-15)</li>
                <li>• Precios: usar punto decimal (ej: 19.99)</li>
                <li>• Cantidades: números enteros positivos</li>
                <li>• Codificación: UTF-8 recomendado</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Requisitos mínimos</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Mínimo 30 días de histórico de ventas</li>
                <li>• Al menos 100 transacciones por producto</li>
                <li>• Productos se crean automáticamente</li>
                <li>• SKU y categoría son opcionales</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
