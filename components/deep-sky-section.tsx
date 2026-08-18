"use client"

import { useEffect, useState } from "react"
import { Telescope } from "lucide-react"

type Apod = {
  date: string
  title: string
  explanation: string
  media_type: "image" | "video"
  url: string
  hdurl?: string
  copyright?: string
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(new Date(`${date}T00:00:00`))
    .toUpperCase()
}

export function DeepSkySection() {
  const [observation, setObservation] = useState<Apod | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false

    async function loadObservation() {
      try {
        const response = await fetch("https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY")
        if (!response.ok) throw new Error("NASA API unavailable")
        const data = (await response.json()) as Apod
        if (!cancelled) setObservation(data)
      } catch {
        if (!cancelled) setError("NASA APOD feed unavailable. Try again later.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadObservation()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section id="deep-sky" className="border-t border-zinc-900 bg-black px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
          <Telescope className="h-4 w-4" aria-hidden="true" />
          <span>[ORBITAL OBSERVATORY]</span>
        </div>

        <div className="mb-8 flex flex-col gap-3 border-b border-zinc-800 pb-6 md:flex-row md:items-end md:justify-between">
          <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">DEEP SKY</h2>
          {observation && <span className="font-mono text-xs tracking-widest text-emerald-400">CAPTURED // {formatDate(observation.date)}</span>}
        </div>

        {loading && <div className="h-[360px] animate-pulse border border-zinc-800 bg-zinc-950 md:h-[520px]" aria-label="Loading NASA observation" />}

        {error && !loading && <div role="alert" className="border border-red-500/30 bg-zinc-950 p-4 font-mono text-xs text-red-300">[ERROR] {error}</div>}

        {observation && !loading && !error && (
          <article className="border border-zinc-800 transition-colors duration-300 hover:border-emerald-500/40">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              <span>[DEEP SKY OBSERVATION]</span>
              <span className="text-emerald-400">{observation.media_type === "image" ? "IMAGE" : "VIDEO"}</span>
            </div>

            <div className="aspect-video border-b border-zinc-800 bg-zinc-950">
              {observation.media_type === "image" ? (
                <img src={observation.url} alt={observation.title} className="h-full w-full object-cover" />
              ) : (
                <iframe src={observation.url} title={observation.title} className="h-full w-full" allowFullScreen />
              )}
            </div>

            <div className="space-y-5 p-5 md:p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">NASA // APOD{observation.copyright ? ` // ${observation.copyright}` : ""}</p>
              <h3 className="text-2xl font-bold text-white md:text-3xl">{observation.title}</h3>
              <p className="max-w-4xl text-sm leading-relaxed text-zinc-400">{observation.explanation}</p>
              <div className="flex justify-end border-t border-zinc-800 pt-5">
                <a
                  href={observation.hdurl || observation.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center border border-zinc-700 px-4 py-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:border-emerald-500 hover:text-emerald-400"
                >
                  OPEN HIGH RES
                </a>
              </div>
            </div>
          </article>
        )}
      </div>
    </section>
  )
}
