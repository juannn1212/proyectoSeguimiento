type Step = { title: string; description?: string }

export default function Stepper({ steps, current }: { steps: Step[]; current: number }) {
  return (
    <div className="flex items-center justify-center gap-4">
      {steps.map((s, i) => {
        const active = i <= current
        return (
          <div key={i} className="flex items-center gap-2">
            <div
              className={
                'flex h-8 w-8 items-center justify-center rounded-full border text-sm ' +
                (active ? 'border-primary bg-primary text-primary-foreground' : 'bg-muted')
              }
            >
              {i + 1}
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-medium leading-none">{s.title}</div>
              {s.description && <div className="text-xs text-muted-foreground">{s.description}</div>}
            </div>
            {i < steps.length - 1 && <div className="mx-2 hidden h-px w-8 bg-border sm:block" />}
          </div>
        )
      })}
    </div>
  )
}


