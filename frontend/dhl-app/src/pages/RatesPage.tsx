import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '@/lib/api'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import Hero from '@/components/Hero'
import FancyButton from '@/components/ui/fancy-button'

const schema = z.object({
  originCountry: z.string().min(2, 'País de origen requerido'),
  originCity: z.string().min(2, 'Ciudad de origen requerida'),
  originPostalCode: z.string().min(2, 'Código postal requerido'),
  destinationCountry: z.string().min(2, 'País de destino requerido'),
  destinationCity: z.string().min(2, 'Ciudad de destino requerida'),
  destinationPostalCode: z.string().min(2, 'Código postal requerido'),
  weightKg: z.number().positive('Peso debe ser positivo'),
  lengthCm: z.number().positive('Largo debe ser positivo'),
  widthCm: z.number().positive('Ancho debe ser positivo'),
  heightCm: z.number().positive('Alto debe ser positivo'),
})

type FormData = z.infer<typeof schema>

export default function RatesPage() {
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      originCountry: 'CO',
      originCity: 'Bogotá',
      originPostalCode: '110111',
      destinationCountry: 'US',
      destinationCity: 'Miami',
      destinationPostalCode: '33101',
      weightKg: 1,
      lengthCm: 20,
      widthCm: 15,
      heightCm: 10,
    }
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setResults([])
    try {
      const resp = await api.post('/api/rates/quote', {
        originCountry: data.originCountry,
        originPostalCode: data.originPostalCode,
        destinationCountry: data.destinationCountry,
        destinationPostalCode: data.destinationPostalCode,
        weightKg: data.weightKg,
        lengthCm: data.lengthCm,
        widthCm: data.widthCm,
        heightCm: data.heightCm,
      })
      setResults(resp.data.services || [])
    } catch (error) {
      console.error('Error fetching rates:', error)
    } finally {
      setLoading(false)
    }
  }

  const countries = [
    { code: 'CO', name: 'Colombia' },
    { code: 'US', name: 'Estados Unidos' },
    { code: 'MX', name: 'México' },
    { code: 'CA', name: 'Canadá' },
    { code: 'BR', name: 'Brasil' },
    { code: 'AR', name: 'Argentina' },
    { code: 'ES', name: 'España' },
    { code: 'FR', name: 'Francia' },
    { code: 'DE', name: 'Alemania' },
    { code: 'GB', name: 'Reino Unido' },
  ]

  return (
    <div className="grid gap-8">
      <Hero />

      <div className="mx-auto w-full max-w-6xl">
        <Card className="border-primary/20 shadow-[0_10px_40px_-10px_rgba(227,6,19,0.35)]">
          <CardHeader className="bg-gradient-to-r from-red-50 to-yellow-50">
            <CardTitle className="text-2xl flex items-center gap-3">
              💰 Cotizador de envíos internacionales
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Obtenga tarifas en tiempo real para sus envíos DHL Express
            </p>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8">
              {/* Origen y Destino */}
              <div className="grid gap-8 lg:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-sm">1</div>
                    <h3 className="text-lg font-semibold">Origen del envío</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="originCountry">País *</Label>
                      <select {...register('originCountry')} className="w-full rounded-md border bg-background px-3 py-2">
                        {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                      </select>
                      {errors.originCountry && <p className="text-xs text-red-600 mt-1">{errors.originCountry.message}</p>}
                    </div>
                    <div>
                      <Label htmlFor="originCity">Ciudad *</Label>
                      <Input {...register('originCity')} placeholder="Ej: Bogotá" />
                      {errors.originCity && <p className="text-xs text-red-600 mt-1">{errors.originCity.message}</p>}
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="originPostalCode">Código postal *</Label>
                      <Input {...register('originPostalCode')} placeholder="Ej: 110111" />
                      {errors.originPostalCode && <p className="text-xs text-red-600 mt-1">{errors.originPostalCode.message}</p>}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">2</div>
                    <h3 className="text-lg font-semibold">Destino del envío</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="destinationCountry">País *</Label>
                      <select {...register('destinationCountry')} className="w-full rounded-md border bg-background px-3 py-2">
                        {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                      </select>
                      {errors.destinationCountry && <p className="text-xs text-red-600 mt-1">{errors.destinationCountry.message}</p>}
                    </div>
                    <div>
                      <Label htmlFor="destinationCity">Ciudad *</Label>
                      <Input {...register('destinationCity')} placeholder="Ej: Miami" />
                      {errors.destinationCity && <p className="text-xs text-red-600 mt-1">{errors.destinationCity.message}</p>}
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="destinationPostalCode">Código postal *</Label>
                      <Input {...register('destinationPostalCode')} placeholder="Ej: 33101" />
                      {errors.destinationPostalCode && <p className="text-xs text-red-600 mt-1">{errors.destinationPostalCode.message}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dimensiones del paquete */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-sm">3</div>
                  <h3 className="text-lg font-semibold">Dimensiones y peso del paquete</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div>
                    <Label htmlFor="weightKg">Peso (kg) *</Label>
                    <Input type="number" step="0.1" {...register('weightKg', { valueAsNumber: true })} />
                    {errors.weightKg && <p className="text-xs text-red-600 mt-1">{errors.weightKg.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="lengthCm">Largo (cm) *</Label>
                    <Input type="number" step="0.1" {...register('lengthCm', { valueAsNumber: true })} />
                    {errors.lengthCm && <p className="text-xs text-red-600 mt-1">{errors.lengthCm.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="widthCm">Ancho (cm) *</Label>
                    <Input type="number" step="0.1" {...register('widthCm', { valueAsNumber: true })} />
                    {errors.widthCm && <p className="text-xs text-red-600 mt-1">{errors.widthCm.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="heightCm">Alto (cm) *</Label>
                    <Input type="number" step="0.1" {...register('heightCm', { valueAsNumber: true })} />
                    {errors.heightCm && <p className="text-xs text-red-600 mt-1">{errors.heightCm.message}</p>}
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-6">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">💡</div>
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-2">Consejos para obtener mejores tarifas</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Use códigos postales precisos para cálculos exactos</li>
                      <li>• Pese y mida su paquete correctamente</li>
                      <li>• Considere consolidar varios artículos en un envío</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <FancyButton type="submit" disabled={loading} className="px-12 py-4 text-lg">
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Consultando tarifas...
                    </span>
                  ) : (
                    '🔍 Obtener cotización'
                  )}
                </FancyButton>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Resultados */}
      {results.length > 0 && (
        <div className="mx-auto w-full max-w-6xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">🚚 Servicios disponibles</CardTitle>
              <p className="text-sm text-muted-foreground">
                Seleccione el servicio que mejor se adapte a sus necesidades
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {results.map((service, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 hover:border-red-300 hover:shadow-lg transition-all duration-200 p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                            <span className="text-red-600 font-bold">🚀</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-slate-900">{service.serviceCode}</h3>
                            <p className="text-sm text-slate-600">
                              Entrega: {service.estimatedDeliveryDate ? 
                                new Date(service.estimatedDeliveryDate).toLocaleDateString('es-ES', { 
                                  weekday: 'long', 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                }) : 'Consultar'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm mt-4">
                          <div>
                            <span className="text-slate-500">Tiempo de tránsito</span>
                            <div className="font-medium">
                              {service.estimatedDeliveryDate ? 
                                Math.ceil((new Date(service.estimatedDeliveryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) + ' días' 
                                : '1-2 días'}
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-500">Seguimiento</span>
                            <div className="font-medium text-green-600">✓ Incluido</div>
                          </div>
                          <div>
                            <span className="text-slate-500">Seguro</span>
                            <div className="font-medium text-green-600">✓ Incluido</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right ml-6">
                        <div className="text-3xl font-bold text-red-600 mb-2">
                          ${service.totalPrice}
                        </div>
                        <div className="text-sm text-slate-500 mb-4">{service.currency}</div>
                        <Button 
                          onClick={() => navigate('/shipment', { 
                            state: { 
                              selectedService: service,
                              quoteData: data 
                            }
                          })}
                          className="w-full"
                        >
                          Seleccionar servicio
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {loading && (
        <div className="mx-auto w-full max-w-6xl">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
              <p className="text-lg font-medium">Consultando tarifas DHL Express...</p>
              <p className="text-sm text-muted-foreground mt-2">Esto puede tomar unos segundos</p>
            </CardContent>
          </Card>
        </div>
      )}

      {!loading && results.length === 0 && (
        <div className="mx-auto w-full max-w-6xl">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-semibold mb-2">¿Listo para enviar?</h3>
              <p className="text-muted-foreground">
                Complete el formulario arriba para ver las mejores tarifas disponibles
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}