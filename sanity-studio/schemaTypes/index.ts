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
import {imageDisplay} from './objects/imageDisplay'
import {textStyle} from './objects/textStyle'
import {caseExhibition} from './documents/caseExhibition'
import {exhibitionPartTypes} from './objects/exhibitionParts'

export const schemaTypes = [
  link,
  imageDisplay,
  textStyle,
  imageWithAlt,
  sectionReference,
  contentSection,
  homepage,
  siteSettings,
  discipline,
  project,
  clientSector,
  teamMember,
  ...exhibitionPartTypes,
  caseExhibition,
]
