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
    <section className="neo-dots border-t-[3px] border-[#171513] px-4 py-12 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 max-w-xl">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[#ef5b5b]">Explore</p>
          <h2 className="text-3xl font-semibold tracking-tight text-[#171513] sm:text-5xl">Pick a place to start.</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {topics.map(({ href, label, description, icon: Icon }) => (
            <Link key={href} href={href} className="neo-card group flex min-h-36 flex-col justify-between bg-[#fffdf8] p-5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#171513] sm:min-h-44">
              <Icon className="size-5 text-[#ef5b5b]" aria-hidden="true" />
              <span>
                <span className="flex items-center justify-between gap-3 text-lg font-semibold text-[#171513]">{label}<ArrowRight className="size-4 text-zinc-600 transition-transform group-hover:translate-x-1 group-hover:text-[#ef5b5b]" aria-hidden="true" /></span>
                <span className="mt-1 block text-sm leading-6 text-[#171513]/65">{description}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
