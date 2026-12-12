import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'motion/react'
import {exhibitionFixtures} from '../data/exhibitions'
import {ExhibitionPage} from './ExhibitionPage'
import './exhibition.css'

const root = document.getElementById('root')!
const slug = root.dataset.exhibition ?? ''
const fixture = exhibitionFixtures[slug]

if (!fixture) throw new Error(`No exhibition fixture for "${slug}"`)

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ExhibitionPage slug={slug} fixture={fixture} />
    </MotionConfig>
  </StrictMode>,
)
