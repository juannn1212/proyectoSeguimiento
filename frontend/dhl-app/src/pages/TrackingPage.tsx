import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function TrackingPage() {
  const [searchParams] = useSearchParams()
  const [tracking, setTracking] = useState('')
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [shipmentInfo, setShipmentInfo] = useState<any>(null)

  useEffect(() => {
    const numberFromUrl = searchParams.get('number')
    if (numberFromUrl) {
      setTracking(numberFromUrl)
      search(numberFromUrl)
    }
  }, [searchParams])

  const search = async (trackingNum?: string) => {
    const num = trackingNum || tracking
    if (!num) return
    
    setLoading(true)
    try {
      const resp = await api.get(`/api/tracking/${encodeURIComponent(num)}`)
      setEvents(resp.data.events || [])
      setShipmentInfo({
        trackingNumber: num,
        status: resp.data.events?.[0]?.status || 'EN TRÁNSITO',
        estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString()
      })
    } catch (error) {
      setEvents([])
      setShipmentInfo(null)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      'CREATED': 'bg-blue-100 text-blue-800',
      'IN_TRANSIT': 'bg-yellow-100 text-yellow-800', 
      'OUT_FOR_DELIVERY': 'bg-orange-100 text-orange-800',
      'DELIVERED': 'bg-green-100 text-green-800',
      'EXCEPTION': 'bg-red-100 text-red-800'
    }
    return statusColors[status] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="grid gap-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Seguimiento de envío</h1>
        <p className="text-muted-foreground mt-2">Rastree su paquete DHL Express en tiempo real</p>
      </div>

      {/* Buscador */}
      <Card className="mx-auto w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-xl text-center">🔍 Buscar envío</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input 
              value={tracking} 
              onChange={(e) => setTracking(e.target.value)} 
              placeholder="Ingrese su número de guía (ej: JD123456789)" 
              className="flex-1 text-center font-mono"
            />
            <Button 
              onClick={() => search()} 
              disabled={!tracking || loading}
              className="px-8"
            >
              {loading ? 'Buscando...' : 'Rastrear'}
            </Button>
          </div>
          <p className="text-xs text-center text-muted-foreground mt-2">
            El número de tracking se encuentra en su etiqueta de envío
          </p>
        </CardContent>
      </Card>

      {/* Información del envío */}
      {shipmentInfo && (
        <div className="mx-auto w-full max-w-4xl">
          <Card>
            <CardHeader className="bg-gradient-to-r from-red-50 to-yellow-50">
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-3">
                  📦 Envío {shipmentInfo.trackingNumber}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(shipmentInfo.status)}`}>
                  {shipmentInfo.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 rounded-lg bg-slate-50">
                  <div className="text-2xl mb-2">🚚</div>
                  <div className="text-sm text-muted-foreground">Estado actual</div>
                  <div className="font-semibold">{shipmentInfo.status}</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-slate-50">
                  <div className="text-2xl mb-2">📅</div>
                  <div className="text-sm text-muted-foreground">Entrega estimada</div>
                  <div className="font-semibold">{shipmentInfo.estimatedDelivery}</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-slate-50">
                  <div className="text-2xl mb-2">🌍</div>
                  <div className="text-sm text-muted-foreground">Servicio</div>
                  <div className="font-semibold">EXPRESS WORLDWIDE</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Timeline de eventos */}
      {events.length > 0 && (
        <div className="mx-auto w-full max-w-4xl">
          <Card>
            <CardHeader>
              <CardTitle>📍 Historial de movimientos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {events.map((event, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-4 h-4 rounded-full ${idx === 0 ? 'bg-red-500' : 'bg-slate-300'}`} />
                      {idx < events.length - 1 && <div className="w-px h-16 bg-slate-200 mt-2" />}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{event.status}</h4>
                          {event.description && (
                            <p className="text-slate-600">{event.description}</p>
                          )}
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          <div>{new Date(event.timestamp).toLocaleDateString()}</div>
                          <div>{new Date(event.timestamp).toLocaleTimeString()}</div>
                        </div>
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>📍</span>
                          <span>{event.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Estado vacío */}
      {!loading && !shipmentInfo && (
        <div className="mx-auto w-full max-w-2xl">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-6xl mb-4">📍</div>
              <h3 className="text-xl font-semibold mb-2">Rastree su envío</h3>
              <p className="text-muted-foreground">
                Ingrese el número de tracking para ver el estado actual y historial de su envío DHL Express
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="mx-auto w-full max-w-2xl">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
              <p className="text-lg font-medium">Consultando información del envío...</p>
              <p className="text-sm text-muted-foreground mt-2">Obteniendo datos en tiempo real</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}