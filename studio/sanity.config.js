import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

// Sidebar: articles first, then the private enquiry inbox.
const structure = (S) =>
  S.list()
    .title('CyberLab')
    .items([
      S.documentTypeListItem('post').title('Articles'),
      S.documentTypeListItem('category').title('Categories'),
      S.documentTypeListItem('author').title('Authors'),
      S.divider(),
      S.listItem()
        .title('Enquiries')
        .child(
          S.documentTypeList('lead')
            .title('Enquiries')
            .defaultOrdering([{field: 'receivedAt', direction: 'desc'}]),
        ),
    ])

export default defineConfig({
  name: 'default',
  title: 'CyberLab',

  projectId: 'k6ix4pv9',
  dataset: 'production',

  plugins: [structureTool({structure}), visionTool()],

  schema: {
    types: schemaTypes,
  },

  document: {
    // Enquiries only ever come from the website (see schemaTypes/lead.js).
    newDocumentOptions: (prev) => prev.filter((item) => item.templateId !== 'lead'),
  },
})
