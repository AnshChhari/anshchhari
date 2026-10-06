import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function BackHome() {
  return <Link href="/" className="nb-pill self-start"><ArrowLeft className="size-4" aria-hidden="true" /> Back</Link>
}
