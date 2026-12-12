import type {StructureResolver} from 'sanity/structure'

const singleton = (S: Parameters<StructureResolver>[0], title: string, schemaType: string, documentId: string) =>
  S.listItem()
    .title(title)
    .id(documentId)
    .child(S.document().schemaType(schemaType).documentId(documentId).title(title))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('3KG Website')
    .items([
      singleton(S, 'Homepage', 'homepage', 'homepage'),
      singleton(S, 'Site Settings', 'siteSettings', 'siteSettings'),
      S.divider(),
      S.documentTypeListItem('discipline').title('Disciplines & Services'),
      S.documentTypeListItem('project').title('Projects'),
      S.documentTypeListItem('caseExhibition').title('Case Exhibitions'),
      S.documentTypeListItem('clientSector').title('Clients by Sector'),
      S.documentTypeListItem('teamMember').title('Team Members'),
    ])
