// Public editorial content only. A deleted manual item can still arrive automatically.
// To retract it across all inputs, add its exact /api/feed ID to suppress.
export const suppress = []
// Keys use "id@hash" from /api/feed. A mismatch automatically removes the edit.
// Each value needs headings and summaries (English and Spanish arrays).
export const corrections = {}
// Only trust a new reporting domain after checking its publisher and URL yourself.
export const trusted = ['www.uscis.gov','www.federalregister.gov','www.justice.gov','travel.state.gov']
export const stories = [
 {
  id:'uscis:uscis-updates-naturalization-application-to-collect-additional-vetting-information',
  url:'https://www.uscis.gov/newsroom/alerts/uscis-updates-naturalization-application-to-collect-additional-vetting-information',
  publisher:'USCIS', kind:'announcement', date:'2026-12-17', archive:true,
  title:'USCIS Updates Naturalization Application to Collect Additional Vetting Information',
  headings:['USCIS announced a new edition of Form N-400','USCIS anunció una nueva edición del formulario N-400'],
  teasers:['The naturalization application asks for additional information, including social media usernames.', 'La solicitud de naturalización pide información adicional, incluidos nombres de usuario en redes sociales.'],
  summaries:['The naturalization application asks for additional information, including social media usernames. USCIS says the new fields are part of its background checks.',
   'La solicitud de naturalización pide información adicional, incluidos nombres de usuario en redes sociales. USCIS explica que los nuevos campos forman parte de la verificación de antecedentes.'],
  evidence:[['citizen','N-400'],['edition','new edition']]
 },
 {
  id:'fr:2026-25582',doc:'2026-25582',sourceHash:'b084b7ecacf7b0ab5a63448ef2db3e91',
  url:'https://www.federalregister.gov/documents/2026/12/16/2026-25582/agency-information-collection-activities-revision-of-a-currently-approved-collection-petition-for',
  publisher:'Federal Register', kind:'notice', date:'2026-12-16', archive:true,
  title:'Agency Information Collection Activities; Revision of a Currently Approved Collection: Petition for Alien Relative',
  headings:['USCIS published a notice about the Petition for Alien Relative','USCIS publicó un aviso sobre la petición de familiar extranjero'],
  teasers:['USCIS invited comments on the information it collects through Form I-130.', 'USCIS pidió comentarios sobre los datos que solicita en el formulario I-130.'],
  summaries:['USCIS invited comments on the information it collects through Form I-130. The notice concerns paperwork and how the agency collects information.',
   'USCIS pidió comentarios sobre los datos que solicita en el formulario I-130. El aviso trata del papeleo y de cómo la agencia recopila esa información.'],
  comments:'2027-01-15',evidence:[['family','I-130']]
 }
]
