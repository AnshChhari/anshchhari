'use client'

import { motion, type Variants } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import Link from 'next/link'
import { Bolt, BounceLetters, Parallax, RingSticker, Sparkle, StickerPop } from '@/components/brutal/ui'

export function Hero() {
  const mainText = 'Ansh Chhari'
  const subText = 'A 17yr old guy who likes to tinker stuff and is currently interested in Artificial Intelligence, Satellite Mesh Networks, BCIs, Philosophy and Psychology.'
  const highlights = ['Artificial Intelligence.', 'Satellite Mesh Networks.', 'BCIs.']

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  return (
    <motion.section variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4 lg:grid-cols-[1fr_340px] lg:gap-6">
      {/* Name block */}
      <div className="relative flex flex-col justify-center pt-2 lg:pt-4">
        <motion.p variants={itemVariants} className="mb-3 self-start">
          <span className="nb-pill nb-yellow min-h-0 -rotate-2 py-1.5">Hey, I am</span>
        </motion.p>

        <Parallax distance={36}>
          <h1 className="nb-display text-[clamp(64px,15vw,176px)]">
            {mainText.split(' ').map((word, index) => (
              <BounceLetters key={word} text={word} delay={0.35 + index * 0.2} className="block pb-[0.04em]" />
            ))}
          </h1>
          <motion.div variants={itemVariants} className="mt-4 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-lg border-[2.5px] border-[var(--nb-ink)] bg-[var(--nb-yellow)] px-3 py-1.5 nb-kicker">
              <span className="nb-shake inline-block"><Bolt className="size-4" /></span> Scroll to explore
              <motion.span animate={{ y: [0, 4, 0] }} transition={{ duration: 2.5, repeat: Infinity }}><ArrowDown className="size-4" aria-hidden="true" /></motion.span>
            </span>
          </motion.div>
        </Parallax>

        {/* "Have a good day" style ring sticker */}
        <StickerPop className="absolute right-0 top-0 hidden sm:block lg:right-2 lg:top-4" rotate={10} delay={0.7}>
          <RingSticker text="HEY, I AM • ANSH CHHARI • " className="size-28 lg:size-36" />
        </StickerPop>
      </div>

      {/* Side card: bio + CTAs */}
      <motion.div variants={itemVariants}>
        <div className="nb-card nb-shadow flex h-full flex-col p-5 lg:p-6">
            <p className="nb-display text-xl leading-[1.05] lg:text-2xl">
              {highlights.map((line, index) => (
                <motion.span key={line} className="block" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.6 + index * 0.12 }}>{line}</motion.span>
              ))}
            </p>
            <motion.div className="my-4 h-[2.5px] origin-left bg-[var(--nb-ink)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: 1, ease: [0.16, 1, 0.3, 1] }} />
            <p className="nb-small">{subText}</p>
            <div className="mt-5 flex flex-col gap-3">
              <Link href="/research" className="nb-pill nb-yellow w-full"><span className="nb-spin-slow inline-block"><Sparkle className="size-4" /></span> View Research</Link>
              <a href="https://www.instagram.com/anshchhari1/" target="_blank" rel="noopener noreferrer" className="nb-pill w-full">Connect</a>
            </div>
          </div>
      </motion.div>
    </motion.section>
  )
}
