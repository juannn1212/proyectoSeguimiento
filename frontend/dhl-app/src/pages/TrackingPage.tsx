import { useState } from 'react'
import api from '@/lib/api'
import Timeline from '@/components/Timeline'

export default function TrackingPage() {
  const [tracking, setTracking] = useState('')
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const search = async () => {
    setLoading(true)
    try {
      const resp = await api.get(`/api/tracking/${encodeURIComponent(tracking)}`)
      setEvents(resp.data.events || [])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Tracking</h1>
      <div className="flex gap-3">
        <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Número de guía" className="flex-1 rounded-md border bg-background px-3 py-2" />
        <button onClick={search} disabled={!tracking || loading} className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50">{loading ? 'Buscando…' : 'Buscar'}</button>
      </div>

      <div className="rounded-xl border bg-card p-4">
        {events.length === 0 ? (
          <div className="text-sm text-muted-foreground">Sin eventos.</div>
        ) : (
          <Timeline events={events.map((ev: any) => ({
            title: ev.status,
            description: ev.description,
            meta: `${ev.location || '-'} · ${new Date(ev.timestamp).toLocaleString()}`
          }))} />
        )}
      </div>
    </div>
  )
}
