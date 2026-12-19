// Enquiries sent through the website forms.
//
// These documents are created by the website's /api/lead function with an ID
// that starts with "lead.". Sanity never serves documents whose ID contains a
// dot to anonymous visitors, so enquiries stay private even though the dataset
// itself is public. Do not create leads by hand here: a document created in
// the Studio gets a plain ID and would be publicly readable.

const KINDS = [
  {title: 'Website fix & review', value: 'free-check'},
  {title: 'Security audit', value: 'audit'},
  {title: 'DPDP readiness', value: 'dpdp'},
  {title: 'Boswas Guard waitlist', value: 'guard-waitlist'},
  {title: 'Partner programme', value: 'partner'},
  {title: 'General enquiry', value: 'contact'},
]

const readOnly = true

export default {
  name: 'lead',
  type: 'document',
  title: 'Enquiry',
  fields: [
    {
      name: 'status',
      type: 'string',
      title: 'Status',
      options: {
        list: [
          {title: 'New', value: 'new'},
          {title: 'Replied', value: 'replied'},
          {title: 'In discussion', value: 'discussion'},
          {title: 'Won', value: 'won'},
          {title: 'Closed', value: 'closed'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'new',
    },
    {name: 'notes', type: 'text', title: 'Internal notes', rows: 3},
    {name: 'ref', type: 'string', title: 'Reference', readOnly},
    {name: 'kind', type: 'string', title: 'Form', options: {list: KINDS}, readOnly},
    {name: 'name', type: 'string', title: 'Name', readOnly},
    {name: 'email', type: 'string', title: 'Email', readOnly},
    {name: 'phone', type: 'string', title: 'Phone', readOnly},
    {name: 'company', type: 'string', title: 'Business', readOnly},
    {name: 'website', type: 'string', title: 'Website / domain', readOnly},
    {name: 'teamSize', type: 'string', title: 'Team size', readOnly},
    {name: 'sector', type: 'string', title: 'Kind of firm', readOnly},
    {name: 'offer', type: 'string', title: 'Offer code', readOnly},
    {name: 'sourceTool', type: 'string', title: 'Source tool', readOnly},
    {name: 'toolScore', type: 'string', title: 'Tool score / grade', readOnly},
    {name: 'topIssues', type: 'text', title: 'Top issues found', rows: 3, readOnly},
    {name: 'message', type: 'text', title: 'Message', readOnly},
    {name: 'page', type: 'string', title: 'Sent from page', readOnly},
    {name: 'receivedAt', type: 'datetime', title: 'Received', readOnly},
    {name: 'consentAt', type: 'datetime', title: 'Consent given', readOnly},
    {name: 'consentVersion', type: 'string', title: 'Consent wording version', readOnly},
  ],
  orderings: [{title: 'Newest first', name: 'receivedDesc', by: [{field: 'receivedAt', direction: 'desc'}]}],
  preview: {
    select: {name: 'name', company: 'company', kind: 'kind', status: 'status', receivedAt: 'receivedAt'},
    prepare({name, company, kind, status, receivedAt}) {
      const form = KINDS.find((k) => k.value === kind)?.title || kind || 'Enquiry'
      const when = receivedAt ? new Date(receivedAt).toLocaleDateString('en-IN') : ''
      return {
        title: [name, company].filter(Boolean).join(' · ') || 'Enquiry',
        subtitle: [String(status || 'new').toUpperCase(), form, when].filter(Boolean).join(' · '),
      }
    },
  },
}
