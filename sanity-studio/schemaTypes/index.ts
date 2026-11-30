import {clientSector} from './documents/clientSector'
import {discipline} from './documents/discipline'
import {homepage} from './documents/homepage'
import {project} from './documents/project'
import {siteSettings} from './documents/siteSettings'
import {teamMember} from './documents/teamMember'
import {imageWithAlt} from './objects/imageWithAlt'
import {link} from './objects/link'
import {contentSection} from './objects/contentSection'
import {sectionReference} from './objects/sectionReference'

export const schemaTypes = [
  link,
  imageWithAlt,
  sectionReference,
  contentSection,
  homepage,
  siteSettings,
  discipline,
  project,
  clientSector,
  teamMember,
]
