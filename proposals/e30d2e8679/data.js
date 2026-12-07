window.DARAJA = {
 version:'7 December 2026',
 topic:{
  areas:[
   ['Data governance and AI in practice','Trusted records, responsible use of data and AI tools, and decisions based on evidence.'],
   ['Cybersecurity and digital trust','Safe digital services and the skills to run them.'],
   ['E-governance and digital public services','How universities and public bodies design and run digital services that people can use.']
  ],
  alternatives:[
   'Skills to govern the digital transition in African universities and public services',
   'Trusted digital systems: building African skills in data governance, cybersecurity and e-governance'
  ],
  cybersecuritySources:[
   ['Strathmore’s Cybersecurity and Infrastructure Research Hub','https://sces.strathmore.edu/cybersecurity-and-infrastructure-csi-research-hub-strathmore-university/'],
   ['NUST’s Department of Cyber Security','https://fci.nust.na/index.php/cyber-security']
  ]
 },
 mobility:{
  types:[
   {id:'master',name:'Master’s',duration:'4–24 months',share:40,rate:890},
   {id:'doctoral',name:'Doctoral',duration:'6–36 months',share:10,rate:1230},
   {id:'trainee',name:'Trainees',duration:'3–6 months',share:25,rate:1230},
   {id:'staff',name:'Staff',duration:'2 weeks–3 months',share:10,rate:2370}
  ],
  targets:[
   ['At least 25%','of master’s and doctoral scholars are credit-seeking. Their home university recognises their study or research abroad.'],
   ['At least 25%','of all scholars are women.'],
   ['At least 10%','of all scholars have special needs or vulnerable status.'],
   ['No more than 20%','of all scholars share one nationality.']
  ]
 },
 funding:{
  ceiling:1450000,
  targetShare:[50,60],
  institutionalRate:900,
  specialNeeds:{minUnit:3000,maxUnit:60000,maxUnitsAtApplication:2},
  callGuide:'https://erasmus-networks.ec.europa.eu/system/files/2026-11/04%20-%20Intra-Africa%20Mobility%20-%20Liberia%20Erasmus%2B%20Info%20Day%20%28EN%29%20%202026-10-30.pdf#page=19',
  example:{
   specialNeedsUnits:1,
   plans:{master:{scholars:7,months:6},doctoral:{scholars:2,months:9},trainee:{scholars:4,months:4},staff:{scholars:2,months:1}}
  }
 },
 partners:[
  {id:'uem',name:'Universidade Eduardo Mondlane',country:'Mozambique',role:'Coordinator · submitting institution',status:'confirmed',offer:'Consortium leadership, mobility and academic decisions; CIUEM can support an institutional digital challenge.',need:'Institutional priorities, accredited programmes, languages, sending/hosting capacity, employer and public hosts, mandate.',links:['wp1','wp2','d-roster','d-programmes','d-budget']},
  {id:'unicv',name:'Universidade de Cabo Verde',country:'Cabo Verde',role:'Partner · prospective host',status:'confirmed',offer:'Digital public services and practice-based research are possibilities to define locally.',need:'Institutional profile under preparation; programmes, accreditation, host capacity, language and practice hosts.',links:['wp2','d-programmes','d-hosts']},
  {id:'su',name:'Strathmore University',country:'Kenya',role:'Partner · prospective host',status:'confirmed',offer:'Potential work-based learning, employer challenges, incubators and recognised traineeships.',need:'Define Strathmore’s contribution and confirm its accredited programmes, possible employers and host capacity.',links:['wp2','d-roster','d-hosts','d-mix']},
  {id:'oau',name:'Obafemi Awolowo University',country:'Nigeria',role:'Partner · prospective host',status:'confirmed',offer:'Academic and digital expertise to specify.',need:'Questions to resolve; programmes, accreditation, capacities, languages and external partners.',links:['wp2','d-programmes','d-roster']},
  {id:'nust',name:'Namibia University of Science and Technology',country:'Namibia',role:'Partner · prospective host',status:'confirmed',offer:'Potential applied digital, community and industry challenges.',need:'Institutional colleagues and mandate; programme, host and employer evidence.',links:['wp2','d-programmes','d-hosts']},
  {id:'tlu',name:'Tallinn University',country:'Estonia',role:'EU technical beneficiary',status:'confirmed',offer:'Participatory design, quality, recognition, supervision, mobility procedures, inclusion, monitoring and capacity transfer.',need:'Named academic, mobility and finance functions; realistic effort and support visits to host universities.',links:['wp1','wp2','wp3','d-leads']}
 ],
 routes:[
  {id:'r-doctoral',label:'Doctoral mobility',type:'doctoral',from:'Eligible African doctoral programmes',to:'Eligible host universities with relevant PhD programmes',status:'proposed',detail:'UniCV, Strathmore, OAU and NUST publicly list potentially relevant PhD programmes. Accreditation, research fit, language, supervision and admission must be verified. UEM’s digital transformation doctorate is in development and is not shown as an eligible host.',links:['unicv','su','oau','nust','wp2','d-programmes']},
  {id:'r-master',label:'Master’s mobility',type:'master',from:'Five partner universities',to:'Another eligible host university with a relevant master’s programme',status:'proposed',detail:'All five publish potentially relevant master’s programmes. Any different-country pair is possible subject to accreditation, academic fit, language, places and recognition.',links:['uem','unicv','su','oau','nust','wp2','d-programmes']},
  {id:'r-trainee',label:'Recognised traineeships',type:'trainee',from:'Eligible home universities',to:'Selected public/private hosts in another eligible host country',status:'awaiting input',detail:'Which institutions, employers and public bodies host traineeships remains open for discussion. The partner university in the host country organises the placement; the home HEI recognises it.',links:['uem','unicv','su','oau','nust','wp2','d-hosts']},
  {id:'r-staff',label:'Staff mobility',type:'staff',from:'Five partner universities',to:'Other eligible host universities',status:'proposed',detail:'Academic, administrative and technical staff can exchange among the partner universities, with different-country destinations and a purpose linked to the project.',links:['uem','unicv','su','oau','nust','wp1','wp2']},
  {id:'r-tlu',label:'Tallinn University staff',type:'support',from:'Tallinn University',to:'Five eligible host universities',status:'proposed',detail:'EU technical partner staff may visit eligible host universities for project implementation, training and academic, administrative or financial support. No student or trainee route to Estonia.',links:['tlu','uem','unicv','su','oau','nust','wp1','d-budget']}
 ],
 wps:[
  {id:'wp1',name:'Management and implementation',status:'proposed',lead:'UEM lead proposed; partner functions and TLU effort to agree',tasks:'Governance and finance; partner needs and accredited programme map; recognition and employer agreements; capacity transfer; quality and risk review.',outputs:'Consortium agreement, programme/recognition matrix, operational handbook, quality reports (proposed).',depends:'Institutional mandates, evidence, finance controls and a validated calculator.',links:['uem','tlu','d-leads','d-programmes','d-budget']},
  {id:'wp2',name:'Selection and supervision of scholarship holders',status:'proposed',lead:'Mobility and academic offices at host universities; precise task leads open',tasks:'Open calls and accessible recruitment; equitable selection; agreements and arrival support; supervision; recognition; participant records and follow-up.',outputs:'Calls, signed mobility plans, completion and recognition records, cohort reviews (proposed).',depends:'Accreditation, host places, inclusion support, eligible routes and balances.',links:['uem','su','d-mix','d-hosts','d-programmes']},
  {id:'wp3',name:'Sustainability, dissemination and exploitation',status:'proposed',lead:'Partner leads for adoption to agree',tasks:'Measure skills and employment; share research and policy evidence; sustain employer agreements and financed post-grant routes.',outputs:'Outcome evidence, dissemination materials and post-grant commitments (proposed).',depends:'Reliable outcome tracking and institutions’ own adoption decisions.',links:['uem','tlu','d-sustain']}
 ],
 decisions:[
  ['d-needs','Partner-specific needs','Each host university','Needs/wishes, digital challenges, offer and institutional endorsement','11 Dec 2026',['uem','unicv','su','oau','nust']],
  ['d-roster','Partner mandates and Strathmore’s contribution','UEM + each institution','Formal institutional mandates and Strathmore’s proposed activities','11 Dec 2026',['su','uem']],
  ['d-priority','Precise Global Gateway Digital priority','UEM + partner universities','Official country/regional priority mapping and sector relevance','18 Dec 2026',['wp1']],
  ['d-programmes','Accredited programmes and recognition','Each host university','Programme names, accreditor and date, language, learning/recognition procedures','11 Dec 2026',['wp1','wp2']],
  ['d-mix','Mobility mix and balanced flows','Mobility offices at host universities','Origin–host matrix, category, duration, nationality and inclusion checks','4 Jan 2027',['wp2','r-master','r-doctoral','r-trainee']],
  ['d-hosts','Employer and public traineeship hosts','Each host university','Host agreements, supervision, challenge, recognition and capacity','4 Jan 2027',['su','wp2','r-trainee']],
  ['d-leads','WP task leads and functions','UEM + beneficiaries','Named functions, effort, deliverable ownership','18 Dec 2026',['wp1','wp2','wp3']],
  ['d-budget','Scholarship scenario and allocations','UEM finance + partner offices','Discuss 50–60% of ceiling; validated calculator, comparable partner allocations, WP lead effort, TLU staff support, special needs and reconciliation','4 Jan 2027',['wp1','wp2']],
  ['d-sustain','Post-grant commitments','Each host university','Funded continuation, adopted procedures and employer relationships','15 Jan 2027',['wp3']]
 ].map(([id,name,owner,evidence,due,links])=>({id,name,owner,evidence,due,links,status:'awaiting input'})),
 roadmap:[['1–4 Dec','Initial coordination on Strathmore’s role, Portal slots and priority mapping'],['11 Dec','Partner evidence and formal mandates'],['18 Dec','Concept freeze: priority, outcomes, provisional leads'],['23 Dec','Part B 1–2 and first workbook inputs'],['4 Jan','Mobility matrix and validated budget scenario'],['8 Jan','Full draft and completed annexes'],['12 Jan','Independent eligibility and consistency review'],['15 Jan','Institutional approvals and upload test'],['19 Jan','Approved, internally reviewed, upload-ready package'],['2 Feb 2027 · 17:00 CET','Call deadline; UEM submits earlier']],
 phases:[['WP1 · setup and agreements',1,8],['WP1 · governance, monitoring and quality',1,48],['WP2 · calls and selection',5,42],['WP2 · cohorts and supervision',7,46],['WP3 · evidence and dissemination',7,48],['WP3 · adoption and continuity',30,48]],
 kpis:[['Completion and recognition','Consortium target pending','Record completed periods, credits/research recognition and reasons for non-completion.'],['Skills and employment','Measured outcomes','A light participant record and consent-based baseline, end-of-mobility and later follow-up on skills, employment or entrepreneurship. Erasmus Without Paper supports administrative exchange, not this outcome tracking; adapt a simple local instrument.'],['Traineeships','Consortium target pending','Recognised placements, host quality and employer challenges.'],['Institutional adoption','Measured outcomes','Procedures, curricula, services and agreements adopted by each HEI.'],['Sustainability','Partner commitments pending','Continuing routes, responsible owners and finance after grant.']],
 tracker:[['Part A and summary','UEM','Legal entities, roles, summary, budget and online fields'],['Part B · relevance','All host universities','Priority mapping, partner needs, complementarity, no double funding'],['Part B · design','Academic leads','Intervention logic, methodology, cross-cutting issues, risk'],['Part B · implementation','UEM + TLU','Roles, staff profiles, governance, monitoring, cost effectiveness, visibility'],['Part B · impact','All partners','Indicators, employment, adoption and sustainability commitments'],['Part B · WP1 table','UEM','Tasks, leads, deliverables, milestones, resources and timing'],['Part B · WP2 table','Mobility offices at host universities','Selection, supervision, recognition, host capacities and timetable'],['Part B · WP3 table','Partner leads for adoption','Dissemination, exploitation and post-grant plan'],['Part B · events and quarter timetable','WP leads','Training/event table and calendar-quarter schedule'],['Part B · ethics, security, declarations','UEM + all','Assess data and safeguarding; complete declarations'],['Previous projects · four years','Each beneficiary','Relevant projects and distinct cost items'],['Budget calculator','UEM finance + all','Blue inputs, formulas, allocation and Part A reconciliation; apparent #REF!'],['Academic programmes XLSX','Each host university','Institution, country, type/name, field, accreditor and date'],['Live Portal annex slots','UEM','Confirm current downloadable Part B, required formats and upload fields']],
 programmeAnchors:[
  {id:'uem',label:'MSc Informatics · Software Engineering / Information Systems',url:'https://ciencias.uem.mz/?page_id=1934'},
  {id:'unicv',label:'MSc Informatics Engineering',url:'https://www.unicv.edu.cv/pt/ensino/cursos/mestrados/4425-engenharia-informatica'},
  {id:'su',label:'MSc Computing & Information Systems / Information Technology',url:'https://sces.strathmore.edu/masters-progammes/'},
  {id:'oau',label:'MSc / PhD Computer Science and Engineering',url:'https://oauife.edu.ng/faculty-of-computing-science-and-engineering/'},
  {id:'nust',label:'Master of Informatics / Computer Science',url:'https://fci.nust.na/index.php/programmes'},
  {id:'tlu',label:'Technical methods and staff capacity transfer',url:'https://www.tlu.ee/en/dt'}
 ],
 doctoralSources:[
  {id:'unicv',label:'PhD Communication, Culture and Technology',url:'https://unicv.edu.cv/en/ensino/cursos/doutoramentos/5839-doutoramento-em-comunicacao-cultura-e-tecnologia'},
  {id:'su',label:'PhD Computer Science',url:'https://sces.strathmore.edu/academic-programmes/phd-in-computer-science/'},
  {id:'oau',label:'PhD Computer Science and Engineering',url:'https://oauife.edu.ng/faculty-of-computing-science-and-engineering/'},
  {id:'nust',label:'PhD Computer Science',url:'https://fci.nust.na/doctor-philosophy-computer-science-communication-networks-forensic-computing-information-security'}
 ],
 risks:[['Accreditation and mandate','No eligible host or authority','Collect formal evidence before route or roster freeze'],['Recognition across borders','Learning period cannot count','Agree plans, supervision and transcript procedure before selection'],['Recruitment and inclusion','Access and completion gaps','Accessible calls, funded support and cohort monitoring'],['Traineeship host capacity','Placement fails or is unrecognised','Host agreements and academic oversight'],['Nationality and flow balance','Concentration breaches design expectations','Test origin/host matrix against call checks'],['Double funding','Same activity or cost charged twice','Compare prior awards and distinct work plans'],['Calculator integrity','Apparent #REF! and old share notes','Validate spreadsheet formulas and current Portal version'],['Holiday-period delays','Evidence and approvals arrive late','11/18 Dec gates and named alternates']]
};
