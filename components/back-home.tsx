import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackHome() {
  return <Link href="/" className="inline-flex min-h-11 items-center gap-2 border border-white/10 px-3 font-mono text-xs uppercase tracking-widest text-zinc-400 transition-colors hover:border-emerald-400/60 hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"><ArrowLeft className="size-4" aria-hidden="true" /> Back</Link>
}
