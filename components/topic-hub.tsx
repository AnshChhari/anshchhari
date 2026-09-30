'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, Rocket, Youtube } from 'lucide-react'

const topics = [
  { href: '/research', label: 'Research', description: 'One paper, carefully tested.', icon: BookOpen },
  { href: '/launchpad', label: 'Launchpad', description: 'Upcoming missions and launch windows.', icon: Rocket },
  { href: '/playlists', label: 'Playlists', description: 'Lectures worth making time for.', icon: Youtube },
]

export function TopicHub() {
  return (
    <section className="border-t border-white/10 px-4 py-12 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 max-w-xl">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">Explore</p>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">Pick a place to start.</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {topics.map(({ href, label, description, icon: Icon }) => (
            <Link key={href} href={href} className="group flex min-h-36 flex-col justify-between rounded-sm border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-emerald-400/60 hover:bg-emerald-400/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:min-h-44">
              <Icon className="size-5 text-emerald-400" aria-hidden="true" />
              <span>
                <span className="flex items-center justify-between gap-3 text-lg font-semibold text-white">{label}<ArrowRight className="size-4 text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-emerald-400" aria-hidden="true" /></span>
                <span className="mt-1 block text-sm leading-6 text-zinc-500">{description}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
