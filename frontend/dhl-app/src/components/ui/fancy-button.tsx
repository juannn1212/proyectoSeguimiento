import { Button } from './button'

export default function FancyButton(props: React.ComponentProps<typeof Button>) {
  const { className = '', ...rest } = props
  return (
    <Button
      className={
        'relative overflow-hidden bg-primary text-primary-foreground shadow-[0_12px_30px_-12px_rgba(227,6,19,0.6)] ' +
        'before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(120%_120%_at_10%_10%,rgba(255,204,0,0.35),transparent)] ' +
        'hover:scale-[1.01] active:scale-[0.99] transition-transform ' +
        className
      }
      {...rest}
    />
  )
}


