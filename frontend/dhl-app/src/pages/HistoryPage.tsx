import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function HistoryPage() {
  const [rates, setRates] = useState<any[]>([])
  const [shipments, setShipments] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      try {
        const [r1, r2] = await Promise.all([
          api.get('/api/history/rates'),
          api.get('/api/history/shipments'),
        ])
        setRates(r1.data.items || [])
        setShipments(r2.data.items || [])
      } catch (error) {
        console.error('Error loading history:', error)
      }
    }
    load()
  }, [])

  return (
    <div className="grid gap-8">
      {/* Cotizaciones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold tracking-tight">Cotizaciones</CardTitle>
        </CardHeader>
        <CardContent>
          {rates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">📋</div>
              <div>No hay cotizaciones registradas</div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-hidden rounded-xl border bg-card">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3">Origen</th>
                      <th className="px-4 py-3">Destino</th>
                      <th className="px-4 py-3">Servicio</th>
                      <th className="px-4 py-3">Precio</th>
                      <th className="px-4 py-3">Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rates.map((q, i) => (
                      <tr key={i} className="border-t transition-colors hover:bg-muted/40">
                        <td className="px-4 py-3">{q.originCountry}-{q.originPostalCode}</td>
                        <td className="px-4 py-3">{q.destinationCountry}-{q.destinationPostalCode}</td>
                        <td className="px-4 py-3">{q.serviceCode}</td>
                        <td className="px-4 py-3 font-medium">{q.totalPrice} {q.currency}</td>
                        <td className="px-4 py-3">{new Date(q.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid gap-4 md:hidden">
                {rates.map((q, i) => (
                  <Card key={i} className="border-l-4 border-l-red-500">
                    <CardContent className="p-4">
                      <div className="grid gap-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Ruta:</span>
                          <span className="font-medium">{q.originCountry} → {q.destinationCountry}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Servicio:</span>
                          <span>{q.serviceCode}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Precio:</span>
                          <span className="font-medium text-red-600">{q.totalPrice} {q.currency}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Fecha:</span>
                          <span>{new Date(q.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Envíos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold tracking-tight">Envíos</CardTitle>
        </CardHeader>
        <CardContent>
          {shipments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">📦</div>
              <div>No hay envíos registrados</div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-hidden rounded-xl border bg-card">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3">Tracking</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shipments.map((s, i) => (
                      <tr key={i} className="border-t transition-colors hover:bg-muted/40">
                        <td className="px-4 py-3 font-mono text-xs">{s.trackingNumber}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                            {s.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">{new Date(s.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <button className="text-red-600 hover:text-red-700 text-xs font-medium">
                            Ver tracking
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid gap-4 md:hidden">
                {shipments.map((s, i) => (
                  <Card key={i} className="border-l-4 border-l-green-500">
                    <CardContent className="p-4">
                      <div className="grid gap-3 text-sm">
                        <div>
                          <div className="text-muted-foreground text-xs mb-1">Tracking Number</div>
                          <div className="font-mono text-xs bg-slate-50 px-2 py-1 rounded">{s.trackingNumber}</div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Estado:</span>
                          <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                            {s.status}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Fecha:</span>
                          <span>{new Date(s.createdAt).toLocaleDateString()}</span>
                        </div>
                        <button className="mt-2 w-full rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-100">
                          Ver tracking completo
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}