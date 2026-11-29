import { BackHome } from '@/components/back-home'
import { Navbar } from '@/components/navbar'
import { ResearchSection } from '@/components/research-section'
import { TickerFooter } from '@/components/ticker-footer'
import { Frame } from '@/components/brutal/ui'

const researchStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': 'https://anshchhari.vercel.app/#person',
      name: 'Ansh Chhari',
      url: 'https://anshchhari.vercel.app',
      sameAs: ['https://github.com/AnshChhari'],
    },
    {
      '@type': 'ScholarlyArticle',
      headline: 'Ternary Relational Networks (TRN) & Context-Gated Signed Evidence Units',
      abstract:
        'A neural network primitive and architecture modeling higher-order ternary relationships and context-gated signed evidence units in PyTorch.',
      author: { '@id': 'https://anshchhari.vercel.app/#person' },
      url: 'https://drive.google.com/file/d/1s1ILKt99YiFknpOYXNuV0xLY4pU-zD9K/view?usp=sharing',
      mainEntityOfPage: 'https://anshchhari.vercel.app/research',
    },
  ],
}

export default function ResearchPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(researchStructuredData).replace(/</g, '\\u003c'),
        }}
      />
      <Frame><Navbar /><BackHome /><ResearchSection /><TickerFooter /></Frame>
    </>
  )
}
