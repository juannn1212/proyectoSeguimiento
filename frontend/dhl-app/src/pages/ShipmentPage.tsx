import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '@/lib/api'
import Stepper from '@/components/Stepper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import FancyButton from '@/components/ui/fancy-button'

const shipmentSchema = z.object({
  // Remitente
  senderName: z.string().min(2, 'Nombre requerido'),
  senderCompany: z.string().min(2, 'Empresa requerida'),
  senderAddress: z.string().min(5, 'Dirección requerida'),
  senderCity: z.string().min(2, 'Ciudad requerida'),
  senderCountry: z.string().min(2, 'País requerido'),
  senderPostal: z.string().min(2, 'Código postal requerido'),
  senderPhone: z.string().min(10, 'Teléfono requerido'),
  senderEmail: z.string().email('Email inválido'),
  
  // Destinatario
  receiverName: z.string().min(2, 'Nombre requerido'),
  receiverCompany: z.string().optional(),
  receiverAddress: z.string().min(5, 'Dirección requerida'),
  receiverCity: z.string().min(2, 'Ciudad requerida'),
  receiverCountry: z.string().min(2, 'País requerido'),
  receiverPostal: z.string().min(2, 'Código postal requerido'),
  receiverPhone: z.string().min(10, 'Teléfono requerido'),
  receiverEmail: z.string().email('Email inválido'),
  
  // Paquete
  weight: z.number().positive('Peso debe ser positivo'),
  length: z.number().positive('Largo debe ser positivo'),
  width: z.number().positive('Ancho debe ser positivo'),
  height: z.number().positive('Alto debe ser positivo'),
  description: z.string().min(5, 'Descripción del contenido requerida'),
  value: z.number().positive('Valor debe ser positivo'),
  currency: z.string().min(3, 'Moneda requerida'),
})

type ShipmentFormData = z.infer<typeof shipmentSchema>

export default function ShipmentPage() {
  const [step, setStep] = useState(0)
  const [creating, setCreating] = useState(false)
  const [result, setResult] = useState<{ trackingNumber: string; labelUrl?: string } | null>(null)

  const { register, handleSubmit, formState: { errors, isValid }, watch, setValue } = useForm<ShipmentFormData>({
    resolver: zodResolver(shipmentSchema),
    mode: 'onChange',
    defaultValues: {
      senderCountry: 'CO',
      receiverCountry: 'US',
      currency: 'USD',
      weight: 1,
      length: 20,
      width: 15,
      height: 10,
      value: 100
    }
  })

  const formData = watch()

  const stepValidation = useMemo(() => {
    const sender = formData.senderName && formData.senderCompany && formData.senderAddress && 
                  formData.senderCity && formData.senderCountry && formData.senderPostal && 
                  formData.senderPhone && formData.senderEmail
    const receiver = formData.receiverName && formData.receiverAddress && formData.receiverCity && 
                    formData.receiverCountry && formData.receiverPostal && formData.receiverPhone && 
                    formData.receiverEmail
    const package_ = formData.weight && formData.length && formData.width && formData.height && 
                     formData.description && formData.value
    
    return { sender, receiver, package: package_ }
  }, [formData])

  const onSubmit = async (data: ShipmentFormData) => {
    setCreating(true)
    try {
      const resp = await api.post('/api/shipments', {
        details: {
          originCountry: data.senderCountry,
          originPostalCode: data.senderPostal,
          destinationCountry: data.receiverCountry,
          destinationPostalCode: data.receiverPostal,
          weightKg: data.weight,
          lengthCm: data.length,
          widthCm: data.width,
          heightCm: data.height
        }
      })
      setResult(resp.data)
      setStep(3)
    } finally {
      setCreating(false)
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
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Crear envío internacional</h1>
        <p className="text-muted-foreground mt-2">Complete la información para generar su envío DHL Express</p>
      </div>

      <Stepper
        steps={[
          { title: 'Remitente', description: 'Datos del origen' },
          { title: 'Destinatario', description: 'Datos del destino' },
          { title: 'Paquete', description: 'Contenido y dimensiones' },
          { title: 'Confirmación', description: 'Revisar y crear' },
        ]}
        current={step}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="mx-auto w-full max-w-4xl">
        {/* Paso 1: Remitente */}
        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📤 Datos del remitente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="senderName">Nombre completo *</Label>
                  <Input {...register('senderName')} placeholder="Juan Pérez" />
                  {errors.senderName && <p className="text-xs text-red-600 mt-1">{errors.senderName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="senderCompany">Empresa *</Label>
                  <Input {...register('senderCompany')} placeholder="Mi Empresa SAS" />
                  {errors.senderCompany && <p className="text-xs text-red-600 mt-1">{errors.senderCompany.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="senderAddress">Dirección completa *</Label>
                <Input {...register('senderAddress')} placeholder="Calle 123 #45-67, Oficina 890" />
                {errors.senderAddress && <p className="text-xs text-red-600 mt-1">{errors.senderAddress.message}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label htmlFor="senderCity">Ciudad *</Label>
                  <Input {...register('senderCity')} placeholder="Bogotá" />
                  {errors.senderCity && <p className="text-xs text-red-600 mt-1">{errors.senderCity.message}</p>}
                </div>
                <div>
                  <Label htmlFor="senderCountry">País *</Label>
                  <select {...register('senderCountry')} className="w-full rounded-md border bg-background px-3 py-2">
                    {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                  {errors.senderCountry && <p className="text-xs text-red-600 mt-1">{errors.senderCountry.message}</p>}
                </div>
                <div>
                  <Label htmlFor="senderPostal">Código postal *</Label>
                  <Input {...register('senderPostal')} placeholder="110111" />
                  {errors.senderPostal && <p className="text-xs text-red-600 mt-1">{errors.senderPostal.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="senderPhone">Teléfono *</Label>
                  <Input {...register('senderPhone')} placeholder="+57 300 123 4567" />
                  {errors.senderPhone && <p className="text-xs text-red-600 mt-1">{errors.senderPhone.message}</p>}
                </div>
                <div>
                  <Label htmlFor="senderEmail">Email *</Label>
                  <Input {...register('senderEmail')} type="email" placeholder="juan@miempresa.com" />
                  {errors.senderEmail && <p className="text-xs text-red-600 mt-1">{errors.senderEmail.message}</p>}
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  type="button" 
                  onClick={() => setStep(1)} 
                  disabled={!stepValidation.sender}
                >
                  Continuar →
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Paso 2: Destinatario */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📥 Datos del destinatario
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="receiverName">Nombre completo *</Label>
                  <Input {...register('receiverName')} placeholder="John Smith" />
                  {errors.receiverName && <p className="text-xs text-red-600 mt-1">{errors.receiverName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="receiverCompany">Empresa (opcional)</Label>
                  <Input {...register('receiverCompany')} placeholder="ABC Company Inc." />
                </div>
              </div>

              <div>
                <Label htmlFor="receiverAddress">Dirección completa *</Label>
                <Input {...register('receiverAddress')} placeholder="123 Main Street, Suite 456" />
                {errors.receiverAddress && <p className="text-xs text-red-600 mt-1">{errors.receiverAddress.message}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label htmlFor="receiverCity">Ciudad *</Label>
                  <Input {...register('receiverCity')} placeholder="Miami" />
                  {errors.receiverCity && <p className="text-xs text-red-600 mt-1">{errors.receiverCity.message}</p>}
                </div>
                <div>
                  <Label htmlFor="receiverCountry">País *</Label>
                  <select {...register('receiverCountry')} className="w-full rounded-md border bg-background px-3 py-2">
                    {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                  {errors.receiverCountry && <p className="text-xs text-red-600 mt-1">{errors.receiverCountry.message}</p>}
                </div>
                <div>
                  <Label htmlFor="receiverPostal">Código postal *</Label>
                  <Input {...register('receiverPostal')} placeholder="33101" />
                  {errors.receiverPostal && <p className="text-xs text-red-600 mt-1">{errors.receiverPostal.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="receiverPhone">Teléfono *</Label>
                  <Input {...register('receiverPhone')} placeholder="+1 305 123 4567" />
                  {errors.receiverPhone && <p className="text-xs text-red-600 mt-1">{errors.receiverPhone.message}</p>}
                </div>
                <div>
                  <Label htmlFor="receiverEmail">Email *</Label>
                  <Input {...register('receiverEmail')} type="email" placeholder="john@company.com" />
                  {errors.receiverEmail && <p className="text-xs text-red-600 mt-1">{errors.receiverEmail.message}</p>}
                </div>
              </div>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(0)}>
                  ← Volver
                </Button>
                <Button 
                  type="button" 
                  onClick={() => setStep(2)} 
                  disabled={!stepValidation.receiver}
                >
                  Continuar →
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Paso 3: Paquete */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📦 Información del paquete
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="description">Descripción del contenido *</Label>
                <Input {...register('description')} placeholder="Documentos comerciales, productos electrónicos, etc." />
                {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <Label htmlFor="weight">Peso (kg) *</Label>
                  <Input type="number" step="0.1" {...register('weight', { valueAsNumber: true })} />
                  {errors.weight && <p className="text-xs text-red-600 mt-1">{errors.weight.message}</p>}
                </div>
                <div>
                  <Label htmlFor="length">Largo (cm) *</Label>
                  <Input type="number" step="0.1" {...register('length', { valueAsNumber: true })} />
                  {errors.length && <p className="text-xs text-red-600 mt-1">{errors.length.message}</p>}
                </div>
                <div>
                  <Label htmlFor="width">Ancho (cm) *</Label>
                  <Input type="number" step="0.1" {...register('width', { valueAsNumber: true })} />
                  {errors.width && <p className="text-xs text-red-600 mt-1">{errors.width.message}</p>}
                </div>
                <div>
                  <Label htmlFor="height">Alto (cm) *</Label>
                  <Input type="number" step="0.1" {...register('height', { valueAsNumber: true })} />
                  {errors.height && <p className="text-xs text-red-600 mt-1">{errors.height.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="value">Valor declarado *</Label>
                  <Input type="number" step="0.01" {...register('value', { valueAsNumber: true })} />
                  {errors.value && <p className="text-xs text-red-600 mt-1">{errors.value.message}</p>}
                </div>
                <div>
                  <Label htmlFor="currency">Moneda *</Label>
                  <select {...register('currency')} className="w-full rounded-md border bg-background px-3 py-2">
                    <option value="USD">USD - Dólar americano</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="COP">COP - Peso colombiano</option>
                  </select>
                  {errors.currency && <p className="text-xs text-red-600 mt-1">{errors.currency.message}</p>}
                </div>
              </div>

              <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
                <h4 className="font-medium text-yellow-800 mb-2">⚠️ Información importante</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Asegúrese de que la descripción sea precisa para aduanas</li>
                  <li>• El valor declarado debe corresponder al valor real de los productos</li>
                  <li>• Productos prohibidos no pueden enviarse (ver términos DHL)</li>
                </ul>
              </div>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  ← Volver
                </Button>
                <Button 
                  type="button" 
                  onClick={() => setStep(3)} 
                  disabled={!stepValidation.package}
                >
                  Revisar envío →
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Paso 4: Confirmación */}
        {step === 3 && !result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ✅ Confirmar envío
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium">Remitente</h4>
                  <div className="rounded-lg bg-slate-50 p-4 text-sm space-y-1">
                    <div><strong>{formData.senderName}</strong></div>
                    <div>{formData.senderCompany}</div>
                    <div>{formData.senderAddress}</div>
                    <div>{formData.senderCity}, {formData.senderCountry} {formData.senderPostal}</div>
                    <div>{formData.senderPhone}</div>
                    <div>{formData.senderEmail}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Destinatario</h4>
                  <div className="rounded-lg bg-slate-50 p-4 text-sm space-y-1">
                    <div><strong>{formData.receiverName}</strong></div>
                    {formData.receiverCompany && <div>{formData.receiverCompany}</div>}
                    <div>{formData.receiverAddress}</div>
                    <div>{formData.receiverCity}, {formData.receiverCountry} {formData.receiverPostal}</div>
                    <div>{formData.receiverPhone}</div>
                    <div>{formData.receiverEmail}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <h4 className="font-medium mb-3">Detalles del paquete</h4>
                <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                  <div>
                    <span className="text-muted-foreground">Peso:</span>
                    <div className="font-medium">{formData.weight} kg</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Dimensiones:</span>
                    <div className="font-medium">{formData.length}×{formData.width}×{formData.height} cm</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Valor:</span>
                    <div className="font-medium">{formData.value} {formData.currency}</div>
                  </div>
                  <div className="md:col-span-1 col-span-2">
                    <span className="text-muted-foreground">Contenido:</span>
                    <div className="font-medium">{formData.description}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                <h4 className="font-medium text-blue-800 mb-2">💰 Estimación de costos</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>Servicio EXPRESS WORLDWIDE:</div>
                  <div className="font-medium">$45.50 USD</div>
                  <div>Impuestos estimados:</div>
                  <div className="font-medium">$4.55 USD</div>
                  <div className="border-t pt-2 font-semibold">Total estimado:</div>
                  <div className="border-t pt-2 font-semibold text-red-600">$50.05 USD</div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(2)}>
                  ← Volver
                </Button>
                <FancyButton type="submit" disabled={creating || !isValid}>
                  {creating ? 'Creando envío...' : 'Crear envío y generar documentos'}
                </FancyButton>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Resultado */}
        {result && (
          <Card className="border-green-200 bg-green-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                🎉 ¡Envío creado exitosamente!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg bg-white p-6 shadow-sm text-center">
                <div className="text-sm text-muted-foreground mb-2">Número de tracking</div>
                <div className="text-2xl font-mono font-bold text-red-600 mb-4">{result.trackingNumber}</div>
                <div className="text-xs text-muted-foreground">Guarde este número para hacer seguimiento a su envío</div>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <button 
                  onClick={async () => {
                    try {
                      const url = `http://localhost:5107/api/shipments/${result.trackingNumber}/label`;
                      console.log('Abriendo etiqueta en:', url);
                      const response = await fetch(url);
                      console.log('Response status:', response.status);
                      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
                      if (response.ok) {
                        const text = await response.text();
                        console.log('Response content length:', text.length);
                        window.open(url, '_blank');
                      } else {
                        alert(`Error ${response.status}: ${response.statusText}`);
                      }
                    } catch (error) {
                      console.error('Error al abrir etiqueta:', error);
                      alert('Error: ' + error.message);
                    }
                  }}
                  className="flex items-center justify-center gap-3 rounded-lg bg-red-600 px-6 py-4 text-white font-medium hover:bg-red-700 transition-colors shadow-lg"
                >
                  <span className="text-xl">📄</span>
                  <div>
                    <div className="font-semibold">Ver Etiqueta DHL</div>
                    <div className="text-xs opacity-90">Abrir e imprimir</div>
                  </div>
                </button>
                <button 
                  onClick={async () => {
                    try {
                      const url = `http://localhost:5107/api/shipments/${result.trackingNumber}/invoice`;
                      console.log('Abriendo factura en:', url);
                      const response = await fetch(url);
                      console.log('Response status:', response.status);
                      if (response.ok) {
                        window.open(url, '_blank');
                      } else {
                        alert(`Error ${response.status}: ${response.statusText}`);
                      }
                    } catch (error) {
                      console.error('Error al abrir factura:', error);
                      alert('Error: ' + error.message);
                    }
                  }}
                  className="flex items-center justify-center gap-3 rounded-lg bg-blue-600 px-6 py-4 text-white font-medium hover:bg-blue-700 transition-colors shadow-lg"
                >
                  <span className="text-xl">🧾</span>
                  <div>
                    <div className="font-semibold">Ver Factura Comercial</div>
                    <div className="text-xs opacity-90">Para aduanas</div>
                  </div>
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => window.location.href = `/tracking?number=${result.trackingNumber}`}
                  className="w-full"
                >
                  📍 Hacer seguimiento
                </Button>
                <Button 
                  type="button" 
                  onClick={() => { setResult(null); setStep(0) }}
                  className="w-full"
                >
                  ➕ Crear otro envío
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  )
}