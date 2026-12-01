'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, type Variants } from 'framer-motion'
import { ArrowUpRight, BookOpen } from 'lucide-react'

const portraitUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image.png-0adouLgYN0n7yq6gTNl5CUfl9vH1QE.webp'

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
}

export function Hero() {
  return (
    <motion.section variants={containerVariants} initial="hidden" animate="visible" className="grid gap-5 lg:grid-cols-[1.15fr_.85fr] lg:gap-6">
      <motion.article variants={itemVariants} className="nb-card nb-paper nb-shadow flex min-h-[440px] flex-col p-5 sm:p-8 lg:min-h-[560px] lg:p-10">
        <div className="flex items-center justify-between gap-3 border-b-2 border-[var(--nb-ink)] pb-3">
          <p className="nb-kicker">Field notes · Vol. 01</p>
          <p className="nb-kicker text-right text-[var(--nb-red)]">Independent studies</p>
        </div>

        <div className="mt-auto pt-10">
          <motion.p variants={itemVariants} className="nb-kicker mb-3 text-[var(--nb-red)]">AI · Space · Mind</motion.p>
          <motion.h1 variants={itemVariants} className="nb-display text-[clamp(4.5rem,11vw,9rem)] leading-[.82] tracking-[-.065em]">
            Ansh<br />Chhari
          </motion.h1>
          <motion.p variants={itemVariants} className="nb-display mt-6 max-w-xl text-2xl leading-tight sm:text-3xl">
            Science, systems, and questions worth following.
          </motion.p>
          <motion.p variants={itemVariants} className="nb-small mt-4 max-w-xl text-base">
            A 17-year-old tinkerer exploring artificial intelligence, satellite networks, brain–computer interfaces, philosophy, and psychology.
          </motion.p>
        </div>

        <motion.div variants={itemVariants} className="mt-8 flex flex-wrap gap-3 border-t-2 border-[var(--nb-ink)] pt-5">
          <Link href="/research" className="nb-pill nb-yellow"><BookOpen className="size-4" aria-hidden="true" /> Read the research</Link>
          <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" className="nb-pill">Connect <ArrowUpRight className="size-4" aria-hidden="true" /></a>
        </motion.div>
      </motion.article>

      <motion.figure variants={itemVariants} className="nb-card nb-shadow relative min-h-[380px] overflow-hidden sm:min-h-[500px] lg:min-h-[560px]">
        <Image
          src={portraitUrl}
          alt="Archival reproduction of a Renaissance study of human proportions, known as Vitruvian Man"
          fill
          unoptimized
          sizes="(max-width: 1024px) 100vw, 42vw"
          className="object-cover object-center contrast-[1.08]"
          priority
        />
        <div className="absolute inset-x-0 bottom-0 bg-[var(--nb-ink)]/95 px-4 py-4 text-[var(--nb-paper)] sm:px-6">
          <p className="nb-kicker text-[var(--nb-yellow)]">Archive plate · 01</p>
          <figcaption className="nb-display mt-1 text-xl sm:text-2xl">Observation begins with the human form.</figcaption>
        </div>
      </motion.figure>
    </motion.section>
  )
}
