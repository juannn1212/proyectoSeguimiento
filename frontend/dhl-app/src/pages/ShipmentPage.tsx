import { useMemo, useState } from 'react'
import api from '@/lib/api'
import Stepper from '@/components/Stepper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import FancyButton from '@/components/ui/fancy-button'

export default function ShipmentPage() {
  const [creating, setCreating] = useState(false)
  const [result, setResult] = useState<{ trackingNumber: string; labelUrl?: string } | null>(null)
  const [step, setStep] = useState(0)
  const [from, setFrom] = useState({ country: '', city: '', postal: '' })
  const [to, setTo] = useState({ country: '', city: '', postal: '' })
  const [pkg, setPkg] = useState({ weight: '', length: '', width: '', height: '' })

  const canContinueFromStep0 = useMemo(() => {
    const hasFrom = from.country && from.city && from.postal
    const hasTo = to.country && to.city && to.postal
    const w = Number(pkg.weight), l = Number(pkg.length), wi = Number(pkg.width), h = Number(pkg.height)
    const hasDims = [w, l, wi, h].every(v => !isNaN(v) && v > 0)
    return hasFrom && hasTo && hasDims
  }, [from, to, pkg])

  const create = async () => {
    setCreating(true)
    try {
      const resp = await api.post('/api/shipments', { rateQuoteId: 1, serviceCode: 'EXPRESS' })
      setResult(resp.data)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="grid gap-8">
      <Stepper
        steps={[
          { title: 'Datos' },
          { title: 'Confirmación' },
          { title: 'Etiqueta' },
        ]}
        current={result ? 2 : step}
      />

      <div className="mx-auto grid w-full max-w-4xl gap-6 md:grid-cols-2">
        {step === 0 && (
        <Card className="md:col-span-2 backdrop-blur">
          <CardHeader>
            <CardTitle>Datos del envío</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="grid gap-3">
              <div className="text-sm font-medium">Remitente</div>
              <Input placeholder="País" value={from.country} onChange={e=>setFrom(v=>({...v, country:e.target.value}))} />
              <Input placeholder="Ciudad" value={from.city} onChange={e=>setFrom(v=>({...v, city:e.target.value}))} />
              <Input placeholder="Postal" value={from.postal} onChange={e=>setFrom(v=>({...v, postal:e.target.value}))} />
            </div>
            <div className="grid gap-3">
              <div className="text-sm font-medium">Destinatario</div>
              <Input placeholder="País" value={to.country} onChange={e=>setTo(v=>({...v, country:e.target.value}))} />
              <Input placeholder="Ciudad" value={to.city} onChange={e=>setTo(v=>({...v, city:e.target.value}))} />
              <Input placeholder="Postal" value={to.postal} onChange={e=>setTo(v=>({...v, postal:e.target.value}))} />
            </div>
            <div className="md:col-span-2 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Input placeholder="Peso (kg)" value={pkg.weight} onChange={e=>setPkg(v=>({...v, weight:e.target.value}))} />
              <Input placeholder="Largo (cm)" value={pkg.length} onChange={e=>setPkg(v=>({...v, length:e.target.value}))} />
              <Input placeholder="Ancho (cm)" value={pkg.width} onChange={e=>setPkg(v=>({...v, width:e.target.value}))} />
              <Input placeholder="Alto (cm)" value={pkg.height} onChange={e=>setPkg(v=>({...v, height:e.target.value}))} />
              <FancyButton onClick={()=> setStep(1)} disabled={!canContinueFromStep0} className="col-span-2 md:col-span-1">
                Continuar
              </FancyButton>
            </div>
          </CardContent>
        </Card>
        )}

        {step === 1 && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Confirmación</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <div><span className="text-muted-foreground">De:</span> {from.country}, {from.city} {from.postal}</div>
              <div><span className="text-muted-foreground">A:</span> {to.country}, {to.city} {to.postal}</div>
              <div><span className="text-muted-foreground">Peso:</span> {pkg.weight} kg</div>
              <div><span className="text-muted-foreground">Dimensiones:</span> {pkg.length}x{pkg.width}x{pkg.height} cm</div>
            </div>
            <div className="mt-4 flex gap-3">
              <FancyButton onClick={create} disabled={creating}>{creating ? 'Creando…' : 'Confirmar y crear'}</FancyButton>
              <button className="rounded-md border px-3 py-2" onClick={()=> setStep(0)}>Volver</button>
            </div>
          </CardContent>
        </Card>
        )}
      </div>

      {result && (
        <Card className="mx-auto w-full max-w-3xl">
          <CardHeader>
            <CardTitle>Envío creado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">Tracking:</div>
            <div className="text-xl font-semibold">{result.trackingNumber}</div>
            {result.labelUrl && (
              <a href={result.labelUrl} target="_blank" className="mt-3 inline-block rounded-md border px-3 py-2">Descargar etiqueta</a>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}


