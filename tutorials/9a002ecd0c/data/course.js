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
    reading: ["ellis", "sanganyado"],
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
    reading: ["ellis", "webster", "sandberg"],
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
    before: ["Week 12. Share your complete IRP for independent reading. Each proposal is assigned to three peers.", "Prepare the role assigned to you using the presenter or independent reviewer workspace below."],
    during: ["Week 13. One colleague presents the proposal on behalf of the author as if it were their own. Two other colleagues then present independent reviews using the shared criteria.", "The author listens for differences in interpretation, asks for clarification and notes the revisions that matter most."],
    after: ["Week 14. Decide which changes to make and why. Revise the IRP and prepare it for the Scientific Committee."],
    output: "A peer presentation and two independent reviews per proposal, followed by a revised IRP.",
    check: ["I shared a complete IRP for review.", "I prepared my assigned presentation or reviews independently.", "I used the feedback to revise the proposal and can explain my choices."],
    reading: ["sanganyado", "shaw"]
  },
  {
    id: "final", week: "Week 15", hours: "3 × 3 h", name: "Scientific Committee seminar",
    lead: "Present the revised IRP and defend the research decisions that make the plan coherent and feasible.",
    before: ["Prepare a presentation covering the problem, contribution, method, planned evidence and timeline.", "Identify changes arising from peer review and rehearse explaining why you made them.", "Prepare for questions about assumptions, alternatives, limitations and the feasibility of the work."],
    during: ["Present your revised proposal and answer questions from the Scientific Committee.", "Explain what a suggested change would mean for the design or schedule."],
    after: ["Record the Committee's questions and any actions relevant to the proposal.", "After successful completion of the course unit, follow the programme procedure for submitting the IRP for formal approval."],
    output: "A revised written IRP, an oral presentation and a discussion with the Scientific Committee.",
    check: ["I can explain the contribution and the evidence expected to support it.", "I can justify a main methodological decision and discuss an alternative.", "I can explain how peer feedback changed my plan."],
    reading: ["sanganyado", "shaw"]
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
  ["webster", "Core", "Webster & Watson (2002)", "Analyzing the Past to Prepare for the Future: Writing a Literature Review", "https://doi.org/10.2307/4132319", "Organise the review around concepts and explain how prior work supports the research problem."],
  ["shaw", "Core", "Shaw (2002)", "What makes good research in software engineering?", "https://doi.org/10.1007/s10009-002-0083-4", "Match the kind of question you ask and result you intend to produce with the evidence needed to evaluate it."],
  ["sanganyado", "Further", "Sanganyado, Nunu & Sanganyado (2023)", "Towards a framework for embedding doctorateness in research proposals", "https://doi.org/10.1080/14703297.2022.2124186", "Check what the proposal shows about your original contribution and independent research decisions."],
  ["sandberg", "Further", "Sandberg & Alvesson (2011)", "Ways of constructing research questions: gap-spotting or problematization?", "https://doi.org/10.1177/1350508410372151", "Consider whether challenging an assumption yields a more useful question than filling an identified gap."],
  ["peffers", "Further", "Peffers, Tuunanen, Rothenberger & Chatterjee (2007)", "A Design Science Research Methodology for Information Systems Research", "https://doi.org/10.2753/MIS0742-1222240302", "Specify what an artefact is meant to achieve and how you will demonstrate and evaluate it."],
  ["runeson", "Further", "Runeson & Höst (2009)", "Guidelines for conducting and reporting case study research in software engineering", "https://doi.org/10.1007/s10664-008-9102-8", "Define the case, justify its selection and identify the unit of analysis and sources of evidence."],
  ["kitchenham", "Further", "Kitchenham et al. (2002)", "Preliminary guidelines for empirical research in software engineering", "https://doi.org/10.1109/TSE.2002.1027796", "Check the design, data collection and analysis decisions for an empirical study."],
  ["sanders", "Further", "Sanders, Pilkington & Pretorius (2022)", "Making research methodologies in theoretical computing explicit", "https://doi.org/10.18489/sacj.v34i1.881", "Explain the approach and what would make a theoretical or algorithmic result valid."],
  ["teresi", "Further", "Teresi, Yu, Stewart & Hays (2022)", "Guidelines for Designing and Evaluating Feasibility Pilot Studies", "https://doi.org/10.1097/MLR.0000000000001664", "Use the feasibility examples to define what a pilot can test about a procedure. The paper concerns studies in health."],
  ["grant", "Further", "Grant & Booth (2009)", "A typology of reviews: An analysis of 14 review types and associated methodologies", "https://doi.org/10.1111/j.1471-1842.2009.00848.x", "Compare what different review types require at the search, appraisal, synthesis and analysis stages."],
  ["snyder", "Further", "Snyder (2019)", "Literature review as a research methodology: An overview and guidelines", "https://doi.org/10.1016/j.jbusres.2019.07.039", "Choose between systematic, semi-systematic and integrative approaches based on the purpose of the review."],
  ["peters", "Further", "Peters et al. (2020)", "Updated methodological guidance for the conduct of scoping reviews", "https://doi.org/10.11124/JBIES-20-00167", "Frame a scoping question and plan how to select, chart and present the available evidence."],
  ["petersen", "Further", "Petersen, Vakkalanka & Kuzniarz (2015)", "Guidelines for conducting systematic mapping studies in software engineering: An update", "https://doi.org/10.1016/j.infsof.2015.03.007", "Design a systematic map and document the search, classification and presentation of studies."],
  ["kitchenhamreviews", "Further", "Kitchenham et al. (2009)", "Systematic literature reviews in software engineering – A systematic literature review", "https://doi.org/10.1016/j.infsof.2008.09.009", "See how software engineering researchers applied a systematic review method and reported their findings."],
  ["borenstein", "Further", "Borenstein et al. (2010)", "A basic introduction to fixed-effect and random-effects models for meta-analysis", "https://doi.org/10.1002/jrsm.12", "Understand the assumptions behind two approaches to pooling effect estimates."],
  ["garritty", "Further", "Garritty et al. (2024)", "Updated recommendations for the Cochrane rapid review methods guidance for rapid reviews of effectiveness", "https://doi.org/10.1136/bmj-2023-076335", "Use this health-research guidance to understand how rapid reviews streamline and document review steps."],
  ["aromataris", "Further", "Aromataris et al. (2015)", "Summarizing systematic reviews: Methodological development, conduct and reporting of an umbrella review approach", "https://doi.org/10.1097/XEB.0000000000000055", "Plan how to identify, appraise and synthesise existing systematic reviews."]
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
