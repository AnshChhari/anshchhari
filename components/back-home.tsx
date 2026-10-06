import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackHome() {
  return <Link href="/" className="neo-button inline-flex min-h-11 items-center gap-2 bg-[#fffdf8] px-4 font-mono text-xs uppercase tracking-widest text-[#171513] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#171513]"><ArrowLeft className="size-4" aria-hidden="true" /> Back</Link>
}
