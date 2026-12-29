// Public editorial content only. A deleted manual item can still arrive automatically.
// To retract it across all inputs, add its exact /api/feed ID to suppress.
export const suppress = []
// Keys use "id@hash" from /api/feed. A mismatch automatically removes the edit.
// Each value needs headings and summaries (English and Spanish arrays).
export const corrections = {
  "fr:2026-26241@840984c14f780da4d3cba06c3d58ec46": {
    "headings": [
      "USCIS announces new minimum investments for EB-5 visas",
      "USCIS anuncia nuevos montos mínimos de inversión para visas EB-5"
    ],
    "summaries": [
      "The notice lists revised minimum investment amounts for the EB-5 immigrant investor program. It gives January 1, 2027 as the effective date.",
      "El aviso indica los nuevos montos mínimos de inversión para el programa EB-5. Señala el 1 de enero de 2027 como fecha de entrada en vigor."
    ]
  },
  "fr:2026-26175@436aac3ab8e495e468af6aac23eeb343": {
    "headings": [
      "DHS publishes a waiver for border construction in Arizona",
      "El DHS publica una exención para obras fronterizas en Arizona"
    ],
    "summaries": [
      "The Department of Homeland Security announced a waiver of certain legal requirements for building barriers and roads near the Arizona border.",
      "El Departamento de Seguridad Nacional anunció una exención de ciertos requisitos legales para construir barreras y caminos cerca de la frontera en Arizona."
    ]
  },
  "fr:2026-26064@c67fdfbe74034089a680c9ac26b30465": {
    "headings": [
      "Social Security proposes changing how some refugee payments count for SSI",
      "El Seguro Social propone cambiar cómo se cuentan ciertas ayudas a refugiados para el SSI"
    ],
    "summaries": [
      "The proposal would change how Social Security classifies households for Supplemental Security Income when they receive certain needs-based refugee payments.",
      "La propuesta cambiaría cómo el Seguro Social clasifica a los hogares para el programa SSI cuando reciben ciertas ayudas para refugiados basadas en la necesidad económica."
    ]
  },
  "fr:2026-25482@97cc5d5663dee9628c4333f972fe357b": {
    "headings": [
      "DHS proposes changes to premium processing times",
      "El DHS propone cambios en los plazos del procesamiento prioritario"
    ],
    "summaries": [
      "The proposal concerns when the processing clock starts and stops. It also proposes a longer timeframe for certain petitions.",
      "La propuesta trata de cuándo empieza y se detiene el plazo de procesamiento. También propone un plazo mayor para ciertas peticiones."
    ]
  },
  "eoir:1477796@4b6b41e9321f035da995b5fb37da933b": {
    "headings": [
      "Immigration courts announce 32 judges, including two temporary judges",
      "Los tribunales de inmigración anuncian 32 jueces, dos de ellos temporales"
    ],
    "summaries": [
      "EOIR announced that 30 immigration judges and two temporary immigration judges took the oath of office.",
      "La EOIR anunció la juramentación de 30 jueces de inmigración y dos jueces temporales."
    ]
  },
  "fr:2026-25758@023589ecfe744a4091b6644f984f2f33": {
    "headings": [
      "DHS publishes notice on ending TPS for Sudan",
      "El DHS publica un aviso sobre el fin del TPS para Sudán"
    ],
    "summaries": [
      "The notice concerns the termination of the Temporary Protected Status designation for Sudan. Check the original for its stated dates and scope.",
      "El aviso trata sobre la terminación de la designación de Sudán para el Estatus de Protección Temporal. Consulta las fechas y el alcance en la fuente original."
    ]
  },
  "fr:2026-25329@cabbd01d1313b5d4db56d3520b4891e4": {
    "headings": [
      "DHS publishes notice on ending TPS for Lebanon",
      "El DHS publica un aviso sobre el fin del TPS para Líbano"
    ],
    "summaries": [
      "The notice concerns the termination of the Temporary Protected Status designation for Lebanon. Check the original for its stated dates and scope.",
      "El aviso trata sobre la terminación de la designación de Líbano para el Estatus de Protección Temporal. Consulta las fechas y el alcance en la fuente original."
    ]
  },
  "fr:2026-25224@3bf4ea00216c0128c421234c6fa36d92": {
    "headings": [
      "DHS publishes notice on ending seven family reunification parole programs",
      "El DHS publica un aviso sobre el fin de siete programas de reunificación familiar"
    ],
    "summaries": [
      "The notice addresses family reunification parole programs for Colombia, Cuba, Ecuador, El Salvador, Guatemala, Haiti and Honduras. It also discusses employment authorization tied to those programs.",
      "El aviso trata del permiso de permanencia temporal por reunificación familiar para Colombia, Cuba, Ecuador, El Salvador, Guatemala, Haití y Honduras. También aborda la autorización de empleo vinculada a esos programas."
    ]
  },
  "fr:2026-25225@756e6bcb40b69bd487df4dcc7668a76e": {
    "headings": [
      "Labor Department publishes a wage rule for certain work visas",
      "El Departamento de Trabajo publica una regla salarial para ciertas visas de trabajo"
    ],
    "summaries": [
      "The rule addresses prevailing wages for certain jobs under PERM and the H-1B, H-1B1 and E-3 programs.",
      "La regla trata sobre los salarios prevalecientes para ciertos empleos bajo el programa PERM y las visas H-1B, H-1B1 y E-3."
    ]
  }
}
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
 },
  {
    "id": "eoir:1478381",
    "publisher": "EOIR",
    "kind": "court",
    "date": "2026-12-18",
    "title": "EOIR Announces Appellate Immigration Judges",
    "url": "https://www.justice.gov/eoir/media/1478381/dl?inline",
    "archive": true,
    "sourceHash": "292ddcc154ee7d6989125366789a63d4",
    "headings": [
      "Two new appellate immigration judges announced",
      "Anuncian dos nuevos jueces de apelación de inmigración"
    ],
    "summaries": [
      "The immigration court agency announced the appointments of Alison Fox and Teresa L. Riley. The notice includes their professional backgrounds.",
      "La agencia de los tribunales de inmigración anunció los nombramientos de Alison Fox y Teresa L. Riley. El aviso incluye sus trayectorias profesionales."
    ],
    "evidence": [
      [
        "court",
        "EOIR"
      ]
    ]
  },
  {
    "id": "fr:2026-21698",
    "doc": "2026-21698",
    "publisher": "Federal Register",
    "kind": "notice",
    "date": "2026-10-23",
    "title": "Agency Information Collection Activities; Extension, Without Change, of a Currently Approved Collection: Application To Register Permanent Residence or Adjust Status",
    "url": "https://www.federalregister.gov/documents/2026/10/23/2026-21698/agency-information-collection-activities-extension-without-change-of-a-currently-approved-collection",
    "comments": "2026-12-22",
    "archive": true,
    "sourceHash": "8d149b322103a5378ab401f38aa6aedf",
    "headings": [
      "USCIS seeks comments on green card application paperwork",
      "USCIS solicita comentarios sobre el formulario de residencia permanente"
    ],
    "summaries": [
      "USCIS invited comments on extending the collection of information for the application to register permanent residence or adjust status. The notice concerns paperwork.",
      "USCIS pidió comentarios sobre la prórroga de la recopilación de datos para la solicitud de residencia permanente o ajuste de estatus. El aviso se refiere al formulario."
    ],
    "evidence": [
      [
        "green",
        "permanent residence"
      ],
      [
        "adjust",
        "adjust status"
      ]
    ]
  },
  {
    "id": "fr:2026-20955",
    "doc": "2026-20955",
    "publisher": "Federal Register",
    "kind": "rule",
    "date": "2026-10-14",
    "title": "Removal of Automatic Extensions for Certain Employment Authorization Documents",
    "url": "https://www.federalregister.gov/documents/2026/10/14/2026-20955/removal-of-automatic-extensions-for-certain-employment-authorization-documents",
    "effective": "2026-10-14",
    "archive": true,
    "sourceHash": "df4214d7e9bfdb911f03b05907abbdbf",
    "headings": [
      "DHS publishes a rule on automatic extensions for certain work permits",
      "El DHS publica una regla sobre prórrogas automáticas de ciertos permisos de trabajo"
    ],
    "summaries": [
      "DHS finalized a rule ending automatic extensions for renewals in certain employment authorization categories. The original document describes the categories and exceptions.",
      "El DHS publicó una regla final que elimina las prórrogas automáticas de renovación en ciertas categorías de autorización de empleo. Consulta las categorías y excepciones en el documento original."
    ],
    "evidence": [
      [
        "extensions",
        "automatic extensions for certain employment authorization"
      ],
      [
        "work",
        "employment authorization"
      ],
      [
        "workrenew",
        "renew their ead"
      ]
    ]
  },
  {
    "id": "fr:C3-2026-15190",
    "doc": "C3-2026-15190",
    "publisher": "Federal Register",
    "kind": "correction",
    "date": "2026-08-31",
    "title": "Affirmative Asylum Referrals Without Interview",
    "url": "https://www.federalregister.gov/documents/2026/08/31/C3-2026-15190/affirmative-asylum-referrals-without-interview",
    "archive": true,
    "sourceHash": "7d54f99d7c78ac7ba10eaf8dc31456cc",
    "headings": [
      "Correction to the table in the affirmative asylum referral rule",
      "Corrección de una tabla de la regla sobre remisión de casos de asilo afirmativo"
    ],
    "summaries": [
      "The Federal Register corrected the table of estimated costs and benefits in the July 28 rule about referrals without an interview.",
      "El Registro Federal corrigió la tabla de costos y beneficios estimados de la regla del 28 de julio sobre la remisión de casos sin entrevista."
    ],
    "evidence": [
      [
        "affirmative",
        "affirmative asylum"
      ],
      [
        "asylum",
        "asylum"
      ]
    ]
  },
  {
    "id": "fr:2026-15190",
    "doc": "2026-15190",
    "publisher": "Federal Register",
    "kind": "rule",
    "date": "2026-07-28",
    "title": "Affirmative Asylum Referrals Without Interview",
    "url": "https://www.federalregister.gov/documents/2026/07/28/2026-15190/affirmative-asylum-referrals-without-interview",
    "effective": "2026-07-28",
    "archive": true,
    "sourceHash": "a38890982360dbb5a0da7e703cd5a6c2",
    "headings": [
      "DHS publishes rule on referring some asylum applications without an interview",
      "El DHS publica una regla sobre la remisión de ciertas solicitudes de asilo sin entrevista"
    ],
    "summaries": [
      "The rule addresses when USCIS may refer certain affirmative asylum applications to immigration court without an interview. It distinguishes a referral from a decision to grant or deny asylum.",
      "La regla trata de cuándo USCIS puede remitir ciertas solicitudes de asilo afirmativo a la corte de inmigración sin entrevista. Distingue la remisión de una decisión de conceder o denegar el asilo."
    ],
    "evidence": [
      [
        "affirmative",
        "affirmative asylum"
      ],
      [
        "asylum",
        "asylum"
      ],
      [
        "court",
        "EOIR"
      ]
    ]
  },
{
  "id": "fr:2026-14698",
  "doc": "2026-14698",
  "publisher": "Federal Register",
  "kind": "correction",
  "date": "2026-07-21",
  "title": "USCIS Immigration Fees and Related Procedures Required by H.R.1 Reconciliation Bill; Correction",
  "url": "https://www.federalregister.gov/documents/2026/07/21/2026-14698/uscis-immigration-fees-and-related-procedures-required-by-hr1-reconciliation-bill-correction",
  "effective": "2026-07-21",
  "archive": true,
  "sourceHash": "e8404a5391cec9b6ff28728672027213",
  "evidence": [
    [
      "asylumwork",
      "(c)(8)"
    ],
    [
      "asylum",
      "pending asylum application"
    ],
    [
      "work",
      "employment authorization"
    ],
    [
      "fees",
      "filing fee"
    ],
    [
      "arrival",
      "I-94"
    ]
  ],
  "headings": [
    "DHS corrects language on initial asylum work permits",
    "El DHS corrige el texto sobre permisos de trabajo iniciales por asilo"
  ],
  "summaries": [
    "DHS published a correction about the processing timeframe for first work permit applications based on pending asylum. The document also discusses filing fees.",
    "El DHS publicó una corrección sobre el plazo para tramitar la primera solicitud de permiso de trabajo por asilo pendiente. El documento también trata las tarifas de presentación."
  ]
}
]
