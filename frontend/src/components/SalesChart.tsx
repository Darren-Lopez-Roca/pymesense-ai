'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

interface SalesData {
  date: string
  total_sales: number
  total_units: number
}

interface SalesChartProps {
  data: SalesData[]
  showUnits?: boolean
}

export default function SalesChart({ data, showUnits = false }: SalesChartProps) {
  const formattedData = data.map((item) => ({
    ...item,
    dateFormatted: format(parseISO(item.date), 'd MMM', { locale: es }),
  }))

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Evolución de Ventas</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="dateFormatted"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              tickLine={false}
            />
            <YAxis
              yAxisId="sales"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}€`}
            />
            {showUnits && (
              <YAxis
                yAxisId="units"
                orientation="right"
                tick={{ fill: '#6b7280', fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
            )}
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              formatter={(value: number, name: string) => [
                name === 'total_sales' ? `${value.toFixed(2)}€` : value,
                name === 'total_sales' ? 'Ventas' : 'Unidades',
              ]}
            />
            <Legend />
            <Line
              yAxisId="sales"
              type="monotone"
              dataKey="total_sales"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
              name="Ventas (€)"
            />
            {showUnits && (
              <Line
                yAxisId="units"
                type="monotone"
                dataKey="total_units"
                stroke="#16a34a"
                strokeWidth={2}
                dot={false}
                name="Unidades"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
