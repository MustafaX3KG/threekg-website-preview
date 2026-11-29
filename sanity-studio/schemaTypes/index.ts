import {clientSector} from './documents/clientSector'
import {discipline} from './documents/discipline'
import {homepage} from './documents/homepage'
import {project} from './documents/project'
import {siteSettings} from './documents/siteSettings'
import {teamMember} from './documents/teamMember'
import {imageWithAlt} from './objects/imageWithAlt'
import {link} from './objects/link'

export const schemaTypes = [
  link,
  imageWithAlt,
  homepage,
  siteSettings,
  discipline,
  project,
  clientSector,
  teamMember,
]
