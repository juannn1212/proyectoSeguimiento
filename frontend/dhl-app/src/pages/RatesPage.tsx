import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '@/lib/api'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import Hero from '@/components/Hero'
import { Label } from '@/components/ui/label'

const schema = z.object({
  originCountry: z.string().min(2),
  originPostalCode: z.string().min(2),
  destinationCountry: z.string().min(2),
  destinationPostalCode: z.string().min(2),
  weightKg: z.number().positive(),
  lengthCm: z.number().positive(),
  widthCm: z.number().positive(),
  heightCm: z.number().positive(),
})

type FormData = z.infer<typeof schema>

export default function RatesPage() {
  const [results, setResults] = useState<any[]>([])
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      originCountry: 'CO',
      originPostalCode: '110111',
      destinationCountry: 'US',
      destinationPostalCode: '33101',
      weightKg: 1 as unknown as number,
      lengthCm: 10 as unknown as number,
      widthCm: 10 as unknown as number,
      heightCm: 10 as unknown as number,
    }
  })

  const onSubmit = async (data: FormData) => {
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
    }
  }

  return (
    <div className="grid gap-8">
      <Hero />

      <div className="mx-auto w-full max-w-5xl">
        <Card className="border-primary/20 shadow-[0_10px_40px_-10px_rgba(227,6,19,0.35)]">
          <CardHeader>
            <CardTitle className="text-xl md:text-2xl">Cotizar envío</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6">
              {/* Origen y Destino */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground">📍 Origen</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="mb-1 block text-xs text-muted-foreground">País</Label>
                      <Input placeholder="Ej: CO" {...register('originCountry')} />
                    </div>
                    <div>
                      <Label className="mb-1 block text-xs text-muted-foreground">Código Postal</Label>
                      <Input placeholder="Ej: 110111" {...register('originPostalCode')} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground">🎯 Destino</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="mb-1 block text-xs text-muted-foreground">País</Label>
                      <Input placeholder="Ej: US" {...register('destinationCountry')} />
                    </div>
                    <div>
                      <Label className="mb-1 block text-xs text-muted-foreground">Código Postal</Label>
                      <Input placeholder="Ej: 33101" {...register('destinationPostalCode')} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Dimensiones del paquete */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">📦 Dimensiones del paquete</h3>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div>
                    <Label className="mb-1 block text-xs text-muted-foreground">Peso (kg)</Label>
                    <Input type="number" step="0.01" placeholder="1.20" {...register('weightKg', { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label className="mb-1 block text-xs text-muted-foreground">Largo (cm)</Label>
                    <Input type="number" step="0.01" placeholder="30" {...register('lengthCm', { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label className="mb-1 block text-xs text-muted-foreground">Ancho (cm)</Label>
                    <Input type="number" step="0.01" placeholder="20" {...register('widthCm', { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label className="mb-1 block text-xs text-muted-foreground">Alto (cm)</Label>
                    <Input type="number" step="0.01" placeholder="15" {...register('heightCm', { valueAsNumber: true })} />
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
                💡 <strong>Tip:</strong> Usa códigos postales reales para obtener cotizaciones más precisas.
              </div>

              <Button disabled={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? 'Consultando…' : 'Ver tarifas'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="mx-auto w-full max-w-5xl">
        <Card>
          <CardHeader>
            <CardTitle>Resultados</CardTitle>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <div className="text-4xl mb-2">💰</div>
                <div>Realiza una búsqueda para ver las tarifas disponibles</div>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Servicio</TableHead>
                        <TableHead>Precio</TableHead>
                        <TableHead>Moneda</TableHead>
                        <TableHead>Entrega estimada</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((r, idx) => (
                        <TableRow key={idx} className="transition-colors hover:bg-muted/40">
                          <TableCell className="font-medium">{r.serviceCode}</TableCell>
                          <TableCell className="font-medium text-red-600">{r.totalPrice}</TableCell>
                          <TableCell>{r.currency}</TableCell>
                          <TableCell>{r.estimatedDeliveryDate ? new Date(r.estimatedDeliveryDate).toLocaleDateString() : '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Cards */}
                <div className="grid gap-4 md:hidden">
                  {results.map((r, idx) => (
                    <Card key={idx} className="border-l-4 border-l-red-500">
                      <CardContent className="p-4">
                        <div className="grid gap-2 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{r.serviceCode}</span>
                            <span className="text-lg font-bold text-red-600">{r.totalPrice} {r.currency}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Entrega estimada:</span>
                            <span>{r.estimatedDeliveryDate ? new Date(r.estimatedDeliveryDate).toLocaleDateString() : 'No disponible'}</span>
                          </div>
                          <Button className="mt-2 w-full" size="sm">
                            Seleccionar servicio
                          </Button>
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
    </div>
  )
}