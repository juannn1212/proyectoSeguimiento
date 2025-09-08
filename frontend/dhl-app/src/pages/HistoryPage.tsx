import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function HistoryPage() {
  const [rates, setRates] = useState<any[]>([])
  const [shipments, setShipments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const navigate = useNavigate()

  const goToTracking = (trackingNumber: string) => {
    navigate(`/tracking?number=${trackingNumber}`)
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [r1, r2] = await Promise.all([
          api.get('/api/history/rates'),
          api.get('/api/history/shipments'),
        ])
        setRates(r1.data.items || [])
        setShipments(r2.data.items || [])
      } catch (error) {
        console.error('Error loading history:', error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredRates = rates.filter(r => 
    !filter || r.originCountry.toLowerCase().includes(filter.toLowerCase()) ||
    r.destinationCountry.toLowerCase().includes(filter.toLowerCase()) ||
    r.serviceCode.toLowerCase().includes(filter.toLowerCase())
  )

  const filteredShipments = shipments.filter(s =>
    !filter || s.trackingNumber.toLowerCase().includes(filter.toLowerCase()) ||
    s.status.toLowerCase().includes(filter.toLowerCase())
  )

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; icon: string }> = {
      'Created': { bg: 'bg-blue-100', text: 'text-blue-800', icon: '📦' },
      'In Transit': { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '🚚' },
      'Out for Delivery': { bg: 'bg-orange-100', text: 'text-orange-800', icon: '🚛' },
      'Delivered': { bg: 'bg-green-100', text: 'text-green-800', icon: '✅' },
    }
    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: '📋' }
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <span>{config.icon}</span>
        {status}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="grid gap-8">
        <Card>
          <CardContent className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
            <p className="text-lg font-medium">Cargando historial...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Historial de envíos</h1>
        <p className="text-muted-foreground mt-2">Revise todas sus cotizaciones y envíos anteriores</p>
      </div>

      {/* Filtros */}
      <Card className="mx-auto w-full max-w-4xl">
        <CardHeader>
          <CardTitle className="text-lg">🔍 Filtrar resultados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="filter">Buscar</Label>
              <Input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="País, servicio, tracking..."
              />
            </div>
            <div>
              <Label htmlFor="dateFrom">Desde</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="dateTo">Hasta</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas rápidas - Responsive */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <Card>
          <CardContent className="p-4 text-center md:p-6">
            <div className="text-xl font-bold text-red-600 md:text-2xl">{rates.length}</div>
            <div className="text-xs text-muted-foreground md:text-sm">Cotizaciones</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center md:p-6">
            <div className="text-xl font-bold text-blue-600 md:text-2xl">{shipments.length}</div>
            <div className="text-xs text-muted-foreground md:text-sm">Envíos creados</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center md:p-6">
            <div className="text-xl font-bold text-green-600 md:text-2xl">
              {shipments.filter(s => s.status === 'Delivered').length}
            </div>
            <div className="text-xs text-muted-foreground md:text-sm">Entregados</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center md:p-6">
            <div className="text-xl font-bold text-yellow-600 md:text-2xl">
              ${rates.reduce((sum, r) => sum + (r.totalPrice || 0), 0).toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground md:text-sm">Total cotizado</div>
          </CardContent>
        </Card>
      </div>

      {/* Cotizaciones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            💰 Cotizaciones ({filteredRates.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredRates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">📋</div>
              <div>No hay cotizaciones que coincidan con los filtros</div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRates.map((quote, i) => (
                <div key={i} className="rounded-lg border border-slate-200 hover:border-red-300 hover:shadow-md transition-all p-4">
                  {/* Mobile Layout */}
                  <div className="block md:hidden">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-semibold text-base">
                          {quote.originCountry} → {quote.destinationCountry}
                        </div>
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium mt-1 inline-block">
                          {quote.serviceCode}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-red-600">
                          ${quote.totalPrice}
                        </div>
                        <div className="text-xs text-slate-500">{quote.currency}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mb-3">
                      <div><span className="font-medium">Origen:</span> {quote.originPostalCode}</div>
                      <div><span className="font-medium">Destino:</span> {quote.destinationPostalCode}</div>
                      <div><span className="font-medium">Peso:</span> {quote.weightKg || 'N/A'} kg</div>
                      <div><span className="font-medium">Fecha:</span> {new Date(quote.createdAt).toLocaleDateString()}</div>
                    </div>
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={() => navigate('/shipment', { state: { quoteId: quote.id } })}
                    >
                      Crear envío
                    </Button>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden md:flex md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <div className="text-lg font-semibold">
                          {quote.originCountry} → {quote.destinationCountry}
                        </div>
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                          {quote.serviceCode}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm text-slate-600">
                        <div><span className="font-medium">Origen:</span> {quote.originPostalCode}</div>
                        <div><span className="font-medium">Destino:</span> {quote.destinationPostalCode}</div>
                        <div><span className="font-medium">Peso:</span> {quote.weightKg || 'N/A'} kg</div>
                        <div><span className="font-medium">Fecha:</span> {new Date(quote.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="text-right ml-6">
                      <div className="text-xl font-bold text-red-600">
                        ${quote.totalPrice} {quote.currency}
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigate('/shipment', { state: { quoteId: quote.id } })}
                      >
                        Crear envío
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Envíos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📦 Envíos ({filteredShipments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredShipments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="text-4xl mb-2">📦</div>
              <div>No hay envíos que coincidan con los filtros</div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredShipments.map((shipment, i) => (
                <div key={i} className="rounded-lg border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all p-4">
                  {/* Mobile Layout */}
                  <div className="block md:hidden">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 mr-3">
                        <div className="font-mono text-sm font-semibold break-all">
                          {shipment.trackingNumber}
                        </div>
                        <div className="mt-1">
                          {getStatusBadge(shipment.status)}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 mb-4">
                      <div><span className="font-medium">Creado:</span> {new Date(shipment.createdAt).toLocaleDateString()}</div>
                      <div><span className="font-medium">Servicio:</span> EXPRESS WORLDWIDE</div>
                      <div><span className="font-medium">Valor:</span> $50.05 USD</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => goToTracking(shipment.trackingNumber)}
                        className="text-xs"
                      >
                        📍 Tracking
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => window.open(`http://localhost:5107/api/shipments/${shipment.trackingNumber}/label`, '_blank')}
                        className="text-xs"
                      >
                        📄 Etiqueta
                      </Button>
                    </div>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden md:flex md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="font-mono text-lg font-semibold">
                          {shipment.trackingNumber}
                        </div>
                        {getStatusBadge(shipment.status)}
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm text-slate-600">
                        <div><span className="font-medium">Creado:</span> {new Date(shipment.createdAt).toLocaleDateString()}</div>
                        <div><span className="font-medium">Servicio:</span> EXPRESS WORLDWIDE</div>
                        <div><span className="font-medium">Valor:</span> $50.05 USD</div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-6">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => goToTracking(shipment.trackingNumber)}
                      >
                        📍 Ver tracking
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => window.open(`http://localhost:5107/api/shipments/${shipment.trackingNumber}/label`, '_blank')}
                      >
                        📄 Etiqueta
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}