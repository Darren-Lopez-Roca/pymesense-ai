'use client'

import { useState, useCallback } from 'react'
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react'
import { clsx } from 'clsx'

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>
  accept?: string
  maxSize?: number
}

export default function FileUpload({
  onUpload,
  accept = '.csv,.xlsx,.xls',
  maxSize = 10 * 1024 * 1024, // 10MB
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `El archivo es demasiado grande. Máximo: ${maxSize / 1024 / 1024}MB`
    }
    const ext = file.name.toLowerCase().split('.').pop()
    if (!['csv', 'xlsx', 'xls'].includes(ext || '')) {
      return 'Formato no soportado. Use CSV, XLSX o XLS'
    }
    return null
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      const validationError = validateFile(droppedFile)
      if (validationError) {
        setError(validationError)
        return
      }
      setFile(droppedFile)
      setError(null)
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      const validationError = validateFile(selectedFile)
      if (validationError) {
        setError(validationError)
        return
      }
      setFile(selectedFile)
      setError(null)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setStatus('uploading')
    setError(null)

    try {
      await onUpload(file)
      setStatus('success')
    } catch (err: any) {
      setStatus('error')
      setError(err.response?.data?.detail || 'Error al subir el archivo')
    }
  }

  const clearFile = () => {
    setFile(null)
    setStatus('idle')
    setError(null)
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Importar Datos de Ventas</h3>

      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={clsx(
          'border-2 border-dashed rounded-lg p-8 text-center transition-colors',
          isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300',
          status === 'success' && 'border-green-500 bg-green-50',
          status === 'error' && 'border-red-500 bg-red-50'
        )}
      >
        {!file ? (
          <>
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">
              Arrastra tu archivo aquí o{' '}
              <label className="text-primary-600 cursor-pointer hover:underline">
                selecciona un archivo
                <input
                  type="file"
                  accept={accept}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </p>
            <p className="text-sm text-gray-500">CSV, XLSX o XLS (máx. 10MB)</p>
          </>
        ) : (
          <div className="flex items-center justify-center space-x-4">
            {status === 'success' ? (
              <CheckCircle className="h-8 w-8 text-green-500" />
            ) : status === 'error' ? (
              <AlertCircle className="h-8 w-8 text-red-500" />
            ) : (
              <File className="h-8 w-8 text-primary-500" />
            )}
            <div className="text-left">
              <p className="font-medium text-gray-900">{file.name}</p>
              <p className="text-sm text-gray-500">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button onClick={clearFile} className="p-2 hover:bg-gray-100 rounded-full">
              <X className="h-5 w-5 text-gray-400" />
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {status === 'success' && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          Archivo importado correctamente
        </div>
      )}

      {file && status !== 'success' && (
        <button
          onClick={handleUpload}
          disabled={status === 'uploading'}
          className="mt-4 w-full btn btn-primary disabled:opacity-50"
        >
          {status === 'uploading' ? 'Subiendo...' : 'Subir Archivo'}
        </button>
      )}

      {/* Format guide */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Formato del archivo</h4>
        <p className="text-sm text-gray-600 mb-2">
          El archivo debe contener las siguientes columnas:
        </p>
        <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
          <li><strong>product_name</strong> - Nombre del producto</li>
          <li><strong>sale_date</strong> - Fecha de venta (YYYY-MM-DD)</li>
          <li><strong>quantity</strong> - Cantidad vendida</li>
          <li><strong>unit_price</strong> - Precio unitario</li>
          <li><em>sku</em> - Código del producto (opcional)</li>
          <li><em>category</em> - Categoría (opcional)</li>
        </ul>
      </div>
    </div>
  )
}
