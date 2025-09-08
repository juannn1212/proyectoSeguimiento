export type TimelineEvent = {
  title: string
  description?: string
  meta?: string
}

export default function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative ml-3 space-y-6 border-l">
      {events.map((e, idx) => (
        <li key={idx} className="ml-4">
          <span className="absolute -left-[7px] mt-1 inline-block h-3 w-3 rounded-full border bg-primary" />
          <div className="text-sm font-medium">{e.title}</div>
          {e.meta && <div className="text-xs text-muted-foreground">{e.meta}</div>}
          {e.description && <div className="text-sm">{e.description}</div>}
        </li>
      ))}
    </ol>
  )
}




