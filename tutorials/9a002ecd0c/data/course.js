"use strict";

const stages = [
  {
    id: "start", week: "Week 1", hours: "1 × 3 h", name: "Course briefing",
    lead: "Understand the semester, the structure of the IRP and what to bring to the first pitch.",
    before: ["Bring your preliminary application proposal and the methodological framework you developed in Research and Innovation Methodologies (MII).", "Note where your thinking has changed and where you still need feedback."],
    during: ["Review the stages, submission expectations and criteria.", "Clarify the difference between the course seminar and formal approval of the IRP."],
    after: ["Draft a short pitch with your problem, expected contribution and an unresolved decision."],
    output: "A first pitch based on the application proposal and your MII work.",
    check: ["I have both starting documents.", "I can name the decision I want feedback on."],
    reading: ["ellis"]
  },
  {
    id: "pitch", week: "Week 3", hours: "1 × 3 h", name: "Initial pitch",
    lead: "Explain the research you intend to undertake and use feedback to identify what needs further work.",
    before: ["State the topic, the specific research problem, and why addressing it matters.", "Explain the intended contribution and how your MII work has informed the proposal.", "End with one unresolved choice on which you would like feedback."],
    during: ["Present your research intentions. Listen for what others understood as the problem and contribution.", "Ask a follow-up question if a comment points to ambiguity or an unsupported assumption."],
    after: ["Record the most consequential feedback and use it to revise the problem statement before Week 6."],
    output: "A concise pitch and one documented revision priority.",
    check: ["I can distinguish my topic from the problem.", "The pitch names a provisional contribution.", "I have identified a revision prompted by feedback."],
    reading: ["ellis", "baptista"],
    diagram: "problem"
  },
  {
    id: "problem", week: "Week 6", hours: "1 × 3 h", name: "Problem and contribution",
    lead: "Use the literature to make the case for a specific problem and an original contribution.",
    before: ["Group relevant studies by idea or finding. Identify where their results agree, diverge or leave something unexplained.", "Write a focused problem statement, your research questions or hypotheses, and the intended contribution."],
    during: ["Present the links between the literature, the problem and the intended contribution.", "Ask which claim would require stronger support or a narrower scope."],
    after: ["Revise the problem statement and identify what evidence could answer each question."],
    output: "A revised problem statement, research questions and a contribution claim grounded in the literature.",
    check: ["Each key claim has a source I can explain.", "Each research question addresses the stated problem.", "I can say what knowledge the study could add."],
    reading: ["ellis", "webster", "alvesson"],
    diagram: "problem"
  },
  {
    id: "methods", week: "Week 9", hours: "1 × 3 h", name: "Method and evidence",
    lead: "Show how each research question can be answered and what the resulting evidence can support.",
    before: ["Map each question to a method, the evidence it will produce and the planned analysis or evaluation.", "Identify one plausible alternative and explain why you favour your chosen method."],
    during: ["Present the question-to-evidence chain. Invite feedback on assumptions, validity and limitations.", "Explain how the chosen method will handle the main threat to a defensible conclusion."],
    after: ["Revise the chain. Record any ethical, data access or validation issue that will affect feasibility."],
    output: "A question-to-evidence map with decisions and limitations that feed into the IRP.",
    check: ["Each question has a method and a source of evidence.", "I have explained what my evidence could support.", "I have identified a key limitation."],
    reading: ["ellis", "shaw", "peffers", "runeson", "kitchenham", "sanders"],
    diagram: "cycle"
  },
  {
    id: "feasibility", week: "Week 10", hours: "1 × 3 h", name: "Feasibility and work plan",
    lead: "Turn the research design into a realistic schedule with dependencies, milestones and planned outputs.",
    before: ["Outline activities, dependencies, resources and expected access to data or participants.", "Map each proposed publication to an expected result or contribution and a plausible submission period.", "Identify the main risk and a practical way to check or manage it."],
    during: ["Present the schedule, publication plan and any approval or resource that could delay the work.", "Ask which milestone or dependency makes the plan most vulnerable."],
    after: ["Resolve or document the viability issue and assemble the complete draft for Week 12."],
    output: "A work plan, timeline and publication plan with a clear response to the main feasibility risk.",
    check: ["The timeline includes approvals, dependencies and annual progress review points.", "Planned publications are linked to expected work.", "I know what I will check first if the plan depends on unconfirmed access."],
    reading: ["teresi", "shaw"]
  },
  {
    id: "peer", week: "Week 13", hours: "2 × 3 h", name: "Peer review",
    lead: "See how your proposal reads to others, practise reviewing independent work and turn feedback into revisions.",
    before: ["Week 12. Share your complete IRP for independent reading. Each proposal is assigned to three peers.", "Use the peer review workspace to prepare the role assigned to you."],
    during: ["Week 13. One colleague presents the proposal on behalf of the author as if it were their own. Two other colleagues then present independent reviews using the shared criteria.", "The author listens for differences in interpretation, asks for clarification and notes the revisions that matter most."],
    after: ["Week 14. Decide which changes to make and why. Revise the IRP and prepare it for the Scientific Committee."],
    output: "A peer presentation and two independent reviews per proposal, followed by a revised IRP.",
    check: ["I shared a complete IRP for review.", "I prepared my assigned presentation or reviews independently.", "I used the feedback to revise the proposal and can explain my choices."],
    reading: ["baptista", "shaw"]
  },
  {
    id: "final", week: "Week 15", hours: "3 × 3 h", name: "Scientific Committee seminar",
    lead: "Present the revised IRP and defend the research decisions that make the plan coherent and feasible.",
    before: ["Prepare a presentation covering the problem, contribution, method, planned evidence and timeline.", "Identify changes arising from peer review and rehearse explaining why you made them.", "Prepare for questions about assumptions, alternatives, limitations and the feasibility of the work."],
    during: ["Present your revised proposal and answer questions from the Scientific Committee.", "Explain what a suggested change would mean for the design or schedule."],
    after: ["Record the Committee's questions and any actions relevant to the proposal."],
    output: "A revised written IRP, an oral presentation and a discussion with the Scientific Committee.",
    check: ["I can explain the contribution and the evidence expected to support it.", "I can justify a main methodological decision and discuss an alternative.", "I can explain how peer feedback changed my plan."],
    reading: ["baptista", "shaw"]
  }
];

const independentWork = {
  "Week 2": ["Prepare your initial pitch", "Revisit your application proposal and MII work. Draft a short pitch that states the problem, intended contribution and one decision on which you want feedback."],
  "Week 4": ["Refine the research problem", "Use the pitch feedback to narrow the problem and identify which claims need support. Find studies that help you establish what is already known."],
  "Week 5": ["Build the case for your contribution", "Compare the most relevant studies. Draft your research questions and explain what answering them would contribute. Prepare to present the case in Week 6."],
  "Week 7": ["Specify the evidence you need", "Revise the problem and questions after Week 6. For each question, identify the data, proof or other evidence you would need to answer it."],
  "Week 8": ["Develop your methodological argument", "Map each question to a method and a plan for analysing or evaluating the evidence. Compare a plausible alternative and prepare to justify your choices in Week 9."],
  "Week 11": ["Assemble the complete IRP", "Use the feedback on feasibility to bring the problem, contribution, methods and work plan into one draft. Check that the schedule accounts for dependencies, resources, ethics and planned publications."],
  "Week 12": ["Share the draft and prepare your peer-review role", "Circulate your complete IRP. Read the proposals assigned to you and prepare each role independently using the shared criteria and role guide."],
  "Week 14": ["Revise the IRP and prepare the final presentation", "Decide which peer suggestions to act on and revise the proposal. Rehearse your presentation and prepare to explain your choices to the Scientific Committee."]
};

const readings = [
  ["ellis", "Core", "Ellis & Levy (2008)", "Framework of Problem-Based Research: A Guide for Novice Researchers on the Development of a Research-Worthy Problem", "https://doi.org/10.28945/438", "Use the figures to test the problem statement and the links between questions, methods and conclusions.", "https://inform.nu/Articles/Vol11/ISJv11p017-033Ellis486.pdf"],
  ["webster", "Core", "Webster & Watson (2002)", "Analyzing the Past to Prepare for the Future: Writing a Literature Review", "https://doi.org/10.2307/4132319", "Organise the review around concepts and explain how prior work supports the research problem.", "https://cci.drexel.edu/faculty/sgasson/Readings/Webster%26Watson%5B2002%5D-WritingALiteratureReview.pdf#page=1"],
  ["mitchell", "Further", "Mitchell (2017)", "In and out of the rabbit hole: Unpacking the research proposal", "https://doi.org/10.18438/B8Q07X", "Read a researcher’s account of using a short preliminary literature search to test whether an idea warrants a proposal.", "https://www.erudit.org/en/journals/eblip/2017-v12-n2-eblip08673/1105413ar.pdf#page=3"],
  ["levy", "Further", "Levy & Ellis (2006)", "A systems approach to conduct an effective literature review in support of information systems research", "https://doi.org/10.28945/479", "Use the framework for gathering, evaluating and synthesising prior work to build the foundation for a study.", "https://inform.nu/Articles/Vol9/V9p181-212Levy99.pdf"],
  ["shaw", "Core", "Shaw (2002)", "What makes good research in software engineering?", "https://doi.org/10.1007/s10009-002-0083-4", "Match the kind of question you ask and result you intend to produce with the evidence needed to evaluate it.", "https://www-2.cs.cmu.edu/~Compose/ftp/shaw-fin-etaps.pdf"],
  ["baptista", "Further", "Baptista et al. (2015)", "The doctorate as an original contribution to knowledge: Considering relationships between originality, creativity, and innovation", "https://doi.org/10.14786/flr.v3i3.147", "Clarify the proposed original contribution to knowledge and explain why it matters in your field.", "https://files.eric.ed.gov/fulltext/EJ1091022.pdf"],
  ["alvesson", "Further", "Alvesson & Sandberg (2011)", "Generating research questions through problematization", "https://doi.org/10.5465/amr.2009.0188", "Consider how questioning assumptions in the literature can generate a research question.", "https://www.4cities.eu/wp-content/uploads/2021/11/ALVESSON-and-SANDBERG-Generating-research-questions-through-problematization.pdf#page=1"],
  ["peffers", "Further", "Peffers, Tuunanen, Rothenberger & Chatterjee (2007)", "A Design Science Research Methodology for Information Systems Research", "https://doi.org/10.2753/MIS0742-1222240302", "Specify what an artefact is meant to achieve and how you will demonstrate and evaluate it.", "https://wise.vub.ac.be/sites/default/files/thesis_info/Design_Science_Research_Methodology_2008.pdf"],
  ["runeson", "Further", "Runeson & Höst (2009)", "Guidelines for conducting and reporting case study research in software engineering", "https://doi.org/10.1007/s10664-008-9102-8", "Define the case, justify its selection and identify the unit of analysis and sources of evidence.", "https://lup.lub.lu.se/search/ws/files/2838283/1276782.pdf"],
  ["kitchenham", "Further", "Kitchenham et al. (2002)", "Preliminary guidelines for empirical research in software engineering", "https://doi.org/10.1109/TSE.2002.1027796", "Check the design, data collection and analysis decisions for an empirical study.", "https://www.cin.ufpe.br/~in1002/leituras/preliminaryGuidelinesEmpiricalResearchSE.pdf"],
  ["sanders", "Further", "Sanders, Pilkington & Pretorius (2022)", "Making research methodologies in theoretical computing explicit", "https://doi.org/10.18489/sacj.v34i1.881", "Explain the approach and what would make a theoretical or algorithmic result valid.", "https://www.scielo.org.za/scielo.php?pid=S2313-78352022000100009&script=sci_arttext"],
  ["teresi", "Further", "Teresi, Yu, Stewart & Hays (2022)", "Guidelines for Designing and Evaluating Feasibility Pilot Studies", "https://doi.org/10.1097/MLR.0000000000001664", "Use the feasibility examples to define what a pilot can test about a procedure. The paper concerns studies in health.", "https://escholarship.org/content/qt7wg2h8n1/qt7wg2h8n1.pdf"],
  ["grant", "Further", "Grant & Booth (2009)", "A typology of reviews: An analysis of 14 review types and associated methodologies", "https://doi.org/10.1111/j.1471-1842.2009.00848.x", "Compare what different review types require at the search, appraisal, synthesis and analysis stages.", "https://onlinelibrary.wiley.com/doi/epdf/10.1111/j.1471-1842.2009.00848.x"],
  ["snyder", "Further", "Snyder (2019)", "Literature review as a research methodology: An overview and guidelines", "https://doi.org/10.1016/j.jbusres.2019.07.039", "Choose between systematic, semi-systematic and integrative approaches based on the purpose of the review.", "https://cmapspublic2.ihmc.us/rid%3D1TWLFN7V2-KPZVYL-SS/Snyder_2019_Literature%20review%20as%20a%20research%20methodology.pdf#page=1"],
  ["munn", "Further", "Munn et al. (2018)", "Systematic review or scoping review? Guidance for authors when choosing between a systematic or scoping review approach", "https://doi.org/10.1186/s12874-018-0611-x", "Choose a scoping or systematic review according to what the review question asks.", "https://link.springer.com/article/10.1186/s12874-018-0611-x"],
  ["arksey", "Further", "Arksey & O’Malley (2005)", "Scoping studies: Towards a methodological framework", "https://doi.org/10.1080/1364557032000119616", "See the purposes of scoping studies and a framework for identifying, charting and summarising the available evidence.", "https://eprints.whiterose.ac.uk/id/eprint/1618/"],
  ["petersen", "Further", "Petersen, Vakkalanka & Kuzniarz (2015)", "Guidelines for conducting systematic mapping studies in software engineering: An update", "https://doi.org/10.1016/j.infsof.2015.03.007", "Design a systematic map and document the search, classification and presentation of studies.", "https://ebse.webspace.durham.ac.uk/wp-content/uploads/sites/49/2023/10/Performing-a-Mapping-Study-web-version.pdf#page=24"],
  ["kitchenhamreviews", "Further", "Kitchenham et al. (2009)", "Systematic literature reviews in software engineering – A systematic literature review", "https://doi.org/10.1016/j.infsof.2008.09.009", "See how software engineering researchers applied a systematic review method and reported their findings.", "https://homepages.dcc.ufmg.br/~rodolfo/dcc823-2-10/SLR/SLRSE_SLR_BK.pdf"],
  ["borenstein", "Further", "Borenstein et al. (2010)", "A basic introduction to fixed-effect and random-effects models for meta-analysis", "https://doi.org/10.1002/jrsm.12", "Understand the assumptions behind two approaches to pooling effect estimates.", "https://faculty.ucmerced.edu/jvevea/classes/290_21/readings/week%2011/Borenstein%20Hedges%20Higgins%20and%20Rothstein%202009.pdf"],
  ["garritty", "Further", "Garritty et al. (2021)", "Cochrane Rapid Reviews Methods Group offers evidence-informed guidance to conduct rapid reviews", "https://doi.org/10.1016/j.jclinepi.2020.10.007", "See which steps rapid reviews can streamline and how to document the resulting limitations.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7557165/"],
  ["fusar", "Further", "Fusar-Poli & Radua (2018)", "Ten simple rules for conducting umbrella reviews", "https://doi.org/10.1136/ebmental-2018-300014", "Plan how to identify, appraise and synthesise existing systematic reviews.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10270421/"],
  ["docherty", "Further", "Docherty & Smith (1999)", "The case for structuring the discussion of scientific papers: Much the same as that for structuring abstracts", "https://doi.org/10.1136/bmj.318.7193.1224", "Structure the discussion around principal findings, strengths and limitations, prior work, implications and open questions.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC1115625/"],
  ["denning", "Further", "Denning et al. (1989)", "Computing as a discipline", "https://doi.org/10.1145/63238.63239", "Use the account of theory, abstraction and design to distinguish the kinds of reasoning your project needs.", "https://www.cs.auckland.ac.nz/courses/compsci747s2c/lectures/denning-1989.pdf#page=1"],
  ["eden", "Further", "Eden (2007)", "Three paradigms of computer science", "https://doi.org/10.1007/s11023-007-9060-8", "Compare what deduction, experimentation and engineering evaluation can establish in computing research.", "https://cse.sc.edu/~mgv/csce190f19/three_paradigms_of_computer_science.pdf"],
  ["floyd", "Further", "Floyd & Paxson (2001)", "Difficulties in simulating the Internet", "https://doi.org/10.1109/90.944338", "Explain why a network model is fit for the question and where simulation claims may fail to generalise.", "https://www.icir.org/floyd/papers/simulate_2001.pdf"],
  ["saltzer", "Further", "Saltzer & Schroeder (1975)", "The protection of information in computer systems", "https://doi.org/10.1109/PROC.1975.9939", "Use the protection principles to reason about which properties a defensive design should satisfy.", "https://www.mit.edu/~Saltzer/publications/protection/index.html"],
  ["pineau", "Further", "Pineau et al. (2021)", "Improving reproducibility in machine learning research (a report from the NeurIPS 2019 reproducibility program)", "https://www.jmlr.org/papers/v22/20-303.html", "Use the reproducibility guidance to document and evaluate an AI experiment.", "https://www.jmlr.org/papers/volume22/20-303/20-303.pdf"],
  ["gruber", "Further", "Gruber (1993)", "A translation approach to portable ontology specifications", "https://doi.org/10.1006/knac.1993.1008", "See how an ontology specifies a shared vocabulary and supports reuse across systems.", "https://tomgruber.org/writing/ontolingua-kaj-1993.pdf"],
  ["mackay", "Further", "Mackay & Fayard (1997)", "HCI, natural science and design: A framework for triangulation across disciplines", "https://doi.org/10.1145/263552.263612", "Consider how design, observation and experiments can inform one another in HCI research.", "https://perso.lisn.upsaclay.fr/mbl/ENS/DEA-IHM/papers/DIS97.Triangulate.pdf"]
];

const roles = {
  presenter: {
    title: "Presenter",
    task: "Present the proposal on behalf of its author. Reconstruct the argument from the draft and present it in the first person, as if you were proposing the study.",
    fields: [
      ["Problem and why it matters", "What remains unresolved, and why is it worth investigating?"],
      ["Question and contribution", "What is the study trying to establish or produce?"],
      ["Method and expected evidence", "What will be done and what will the evidence support?"],
      ["Feasibility and open issue", "What assumption or dependency still needs clarification?"]
    ]
  },
  reviewer1: {
    title: "Reviewer 1",
    task: "Read the proposal and prepare your own review ahead of the session. Use the same criteria as Reviewer 2 and refer to specific passages or sections.",
    fields: [
      ["Problem and contribution", "Where does the literature support the problem, and what is original about the proposed contribution?"],
      ["Method and evidence", "Which question is best supported? Which link between a question, method and evidence needs work?"],
      ["Feasibility and ethics", "Which dependency, resource or approval needs clarification?"],
      ["Priority recommendation", "What should the author change first, and why?"]
    ]
  },
  reviewer2: {
    title: "Reviewer 2",
    task: "Prepare an independent review using the shared criteria. Form your own judgement about the argument and the most consequential change before hearing the other review.",
    fields: [
      ["Problem and contribution", "Where does the literature support the problem, and what is original about the proposed contribution?"],
      ["Method and evidence", "Which question is best supported? Which link between a question, method and evidence needs work?"],
      ["Feasibility and ethics", "Which dependency, resource or approval needs clarification?"],
      ["Priority recommendation", "What should the author change first, and why?"]
    ]
  },
  author: {
    title: "Author",
    task: "Listen to how the presenter understood the proposal. Compare the two reviews and decide what to change in the revised IRP.",
    fields: [
      ["What the presenter understood", "Where did their reading diverge from your intention?"],
      ["Feedback to act on", "Which suggestion will you implement and where?"],
      ["Feedback to discuss", "Which suggestion requires clarification or input from your supervisors?"],
      ["Revision rationale", "What will change, what will you retain, and why?"]
    ]
  }
};
