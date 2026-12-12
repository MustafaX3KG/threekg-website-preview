import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'motion/react'
import CaseStudyPage from '../components/case-study/CaseStudyPage'
import {useCaseStudy} from '../data/caseStudy'
import {caseStudyFixtures} from '../data/caseStudies'
import '../index.css'

function App({slug}: {slug: string}) {
  const chapters = useCaseStudy(slug, caseStudyFixtures[slug])
  return <CaseStudyPage chapters={chapters} />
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
