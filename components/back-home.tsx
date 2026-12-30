import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackHome() {
  return (
    <Link href="/" className="nb-pill nb-focus group self-start">
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> Back to console
    </Link>
  )
}
