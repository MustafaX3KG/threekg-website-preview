import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'motion/react'
import CaseStudyPage from '../components/case-study/CaseStudyPage'
import {useCaseStudy, type CaseStudy} from '../data/caseStudy'
import {alxArabia} from '../data/caseStudies/alxArabia'
import '../index.css'

// Fixtures by slug; each case study page is an HTML entry at work/<slug>/index.html.
const fixtures: Record<string, CaseStudy> = {'alx-arabia': alxArabia}

function App({slug}: {slug: string}) {
  const study = useCaseStudy(slug, fixtures[slug])
  return <CaseStudyPage study={study} />
}

const root = document.getElementById('root')!
const slug = root.dataset.caseStudy!
createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App slug={slug} />
    </MotionConfig>
  </StrictMode>,
)
