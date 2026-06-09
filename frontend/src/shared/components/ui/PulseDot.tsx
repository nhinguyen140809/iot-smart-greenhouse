import { clsx } from 'clsx'

interface PulseDotProps {
  /** Extra classes (e.g. sizing override). Defaults to a 2.5 green dot. */
  className?: string
}

/** Small green dot with a glowing "live" pulse — the realtime indicator. */
export function PulseDot({ className }: PulseDotProps) {
  return (
    <span
      className={clsx(
        'inline-block h-2.5 w-2.5 animate-[pulse-glow_2s_infinite] rounded-full bg-mongo-green',
        className
      )}
    />
  )
}
