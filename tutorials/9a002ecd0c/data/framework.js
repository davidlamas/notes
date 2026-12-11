"use strict";

// Coordinates place the labelled controls over the adapted cycle diagram.
const researchDiagrams = {
  cycle: {
    title: "Problem-based research cycle",
    figure: 1,
    page: 3,
    nodes: [
      ["goal", "Goals", 50, 9],
      ["questions", "Research questions", 50, 31],
      ["methods", "Methodology", 81, 64],
      ["results", "Results", 70, 89],
      ["discussion", "Discussion", 30, 89],
      ["conclusions", "Conclusions", 19, 64],
      ["problem", "Research problem", 50, 53],
      ["literature", "Literature review"]
    ]
  },
  scope: {
    title: "From topic to research question",
    figure: 2,
    page: 5,
    nodes: [
      ["topic", "Topic"],
      ["problem", "Research problem"],
      ["goal", "Research goal"],
      ["questions", "Research question"]
    ]
  }
};

// The same concept is available wherever it appears in the two diagrams.
const concepts = {
  topic: {
    label: "Topic",
    purpose: "A topic names the area of inquiry. It gives readers a way into the literature and a context for the more specific problem your study will address.",
    guidelines: ["Name the phenomenon or technical area and the setting that matters to you.", "Try several combinations of search terms. Record how relevant fields name the same phenomenon and which bodies of work could inform your study.", "Narrow the topic until you can name a tension, uncertainty or limitation worth investigating."],
    examples: [["Narrowing a topic", "Digital public services → online public-service forms → recovery from form-validation errors.", "Each step reduces the scope. The final phrase is still a topic. It leaves open what is unresolved about recovery."]],
    references: ["ellis", "webster"],
    prompt: "What narrower part of the topic is relevant to your study?",
    stage: "pitch"
  },
  problem: {
    label: "Research problem",
    purpose: "The research problem identifies something consequential that remains unresolved. It can arise from conflicting findings, a limitation of current methods, or an assumption that deserves scrutiny.",
    guidelines: ["State what relevant evidence already establishes. Identify the specific uncertainty and the context in which it arises.", "Explain who or what is affected and why resolving the uncertainty would matter to the field.", "Show that the proposed scope is feasible. A missing study is a starting point for the argument. Its absence alone gives little reason to carry it out."],
    examples: [["Evidence gap with a consequence", "Existing studies of form-error messages measure whether users notice them. For first-time users of public-service forms, it remains unclear which message designs help them correct the error.", "A proposal would need to cite evidence for both claims and explain why successful correction matters."]],
    references: ["ellis", "alvesson", "webster"],
    prompt: "Which cited finding or limitation shows that this problem warrants investigation?",
    stage: "problem"
  },
  goal: {
    label: "Research goal",
    purpose: "The goal states what the study intends to accomplish in response to the problem. Objectives give it more detail and help determine the questions, evidence and work plan.",
    guidelines: ["Use a verb that makes the intended outcome clear, such as explain, compare, design and evaluate, or establish.", "Identify the people, systems or conditions to which the goal applies. Check that the time, expertise and access required are realistic.", "Separate the intended research outcome from the activities you will carry out. Explain what you would learn by doing those activities."],
    examples: [["Comparative goal", "Determine whether actionable messages improve first-time users’ recovery from validation errors in public-service forms.", "This commits the study to comparing recovery under specified conditions. It leaves the method and outcome measures to be justified."]],
    references: ["ellis", "baptista"],
    prompt: "If you achieve this goal, how will it address the problem you identified?",
    stage: "pitch"
  },
  questions: {
    label: "Research questions",
    purpose: "Research questions specify what the study must establish. The type of question helps you decide what evidence would count as an answer.",
    guidelines: ["Trace each question to the goal. Define its key terms, relevant population or system, and scope.", "Check the kind of claim your design can support. A causal question calls for evidence that can distinguish the proposed cause from competing explanations.", "Use subquestions when they divide a larger question into answerable parts. State hypotheses where prior work and the study design warrant a specific, testable prediction."],
    examples: [
      ["Descriptive", "Where do first-time users abandon a public-service form after a validation error?", "An answer characterises what happens. It needs a defined population and records of where users abandon the form."],
      ["Exploratory", "How do first-time users interpret validation messages when they attempt to correct an error?", "An answer describes patterns in users’ interpretations and reasoning. Observations and interviews can help elicit them."],
      ["Associational", "How is successful recovery associated with prior experience using online public-service forms?", "An observational study can estimate the association. Experience may be related to other factors, such as digital literacy."],
      ["Causal", "Does adding an actionable correction to a generic error message increase successful recovery?", "A controlled comparison can isolate the effect of the correction. Define successful recovery and the comparison conditions in advance."],
      ["Design and evaluation", "Which message and focus-management design helps users recover with a screen reader, and under what conditions?", "The study needs an explicit design rationale and evaluation in relevant tasks, with evidence of how the design performs."],
      ["Analytical", "Under which assumptions does a validation algorithm detect every violation in a specified class of form constraints?", "The answer requires a formal definition, a proof or a counterexample, and an account of the conditions under which it holds."]
    ],
    references: ["ellis", "shaw", "sanders", "alvesson"],
    prompt: "Could someone identify what you need to observe or establish to answer this question?",
    stage: "methods"
  },
  methods: {
    label: "Methodology",
    purpose: "Methodology explains why your research design can answer the questions. Methods are the procedures that produce and analyse the evidence. A thesis can combine approaches when each addresses a clear part of the argument.",
    guidelines: ["For each question, specify the claim you aim to support, the evidence you need, how you will obtain it and how you will analyse or evaluate it.", "Explain why you chose this design, what alternatives you considered, and what could weaken your conclusions.", "Describe access, ethics, data management and feasibility. Give enough detail for a reader to judge whether the plan can be carried out."],
    examplesHeading: "Approaches in informatics",
    examples: [
      ["Formal reasoning", "Formalise form constraints and prove the conditions under which the validator detects violations.", "Define assumptions and proof obligations, and look for counterexamples at the boundary.", ["sanders"]],
      ["Controlled empirical comparison", "Compare two error-message designs on equivalent form tasks.", "Specify how users are assigned, how recovery is measured, and how you will estimate the effect and its uncertainty.", ["kitchenham"]],
      ["Qualitative case study", "Study how an organisation adopts a new information system using interviews, observations and records of work.", "Define the case, explain how you will interpret the evidence, and look for cases that challenge the emerging explanation.", ["runeson"]],
      ["Mixed methods", "Measure recovery rates and interview selected participants about the steps that helped or hindered them.", "Explain how you will combine the interviews and outcome data to address the question.", ["mackay"]],
      ["Design science", "Build and evaluate an accessible error-feedback component for transaction forms.", "Specify the requirements, comparison or baseline, and criteria for judging how the artefact performs.", ["peffers", "mackay"]],
      ["Network modelling and measurement", "Compare latency under different traffic loads using a model informed by network measurements.", "Justify the model and workloads. Check whether the conclusions hold under plausible changes in the assumptions.", ["floyd"]],
      ["Security assurance", "Assess whether a proposed access-control design enforces a stated policy.", "State the trust assumptions and security properties. Distinguish what follows from the model from what tests of the implementation can establish.", ["saltzer"]],
      ["AI benchmarking", "Compare two models on a classification task with separate development and evaluation data.", "Justify the baselines and metrics, test sensitivity to variation in the data or training, and document what another researcher would need to repeat the evaluation.", ["pineau"]],
      ["Knowledge engineering", "Represent public-service eligibility rules in an ontology and evaluate whether it answers the intended queries.", "Define the vocabulary, document modelling decisions, and test coverage and consistency against representative cases.", ["gruber"]],
      ["Evidence synthesis", "Conduct a systematic review of controlled studies on validation-message design.", "Specify the search, selection, appraisal and synthesis procedures, and justify the scope of the review.", ["kitchenhamreviews"]]
    ],
    references: ["denning", "eden", "shaw", "sanders"],
    prompt: "Which design decision protects the interpretation of your main result?",
    stage: "methods"
  },
  results: {
    label: "Results",
    purpose: "Results show what the study found, produced or established. In the IRP, specify what the results will look like and how you will report them across plausible outcomes.",
    guidelines: ["Organise results by research question. Include the evidence needed to judge each answer, such as an effect and its uncertainty, a theme and supporting observations, or a theorem and its conditions.", "Explain how you will handle missing observations, unexpected findings and outcomes with unclear effects.", "Use displays proportionate to the claim. Give units and denominators for numbers, context for excerpts, and exact assumptions for analytical results."],
    examples: [["Illustrative comparison", "For each message design, report the number of users who recovered out of the number tested, the difference between recovery rates and the uncertainty around that difference.", "This gives the reader a basis for interpreting both the magnitude and precision of the observed difference."]],
    references: ["shaw", "kitchenham", "sanders"],
    prompt: "What will you report if the results are uncertain or the expected pattern does not emerge?",
    stage: "methods"
  },
  discussion: {
    label: "Discussion",
    purpose: "The discussion explains what the results mean, relates them to existing research and examines how far the evidence supports the proposed interpretation. It connects the findings to the contribution you can defend.",
    guidelines: ["State the main finding for each question and explain how it bears on your interpretation.", "Compare it with relevant prior work. Consider why findings agree or differ, including differences in participants, tasks, assumptions or measures.", "Test alternative explanations, examine unexpected findings and explain how limitations affect the strength and reach of each claim.", "Develop the implications for research or practice. Identify what evidence would distinguish the remaining explanations."],
    examples: [["Interpreting a hypothetical result", "Actionable messages improved recovery in the desktop task, while estimates for the screen-reader condition were imprecise.", "Discuss why the result may depend on how focus is managed. Compare the pattern with accessibility studies and explain what further evidence is needed before advising a change across settings."]],
    references: ["docherty", "shaw", "baptista"],
    prompt: "What competing explanation could fit an expected result, and how would you assess it?",
    stage: "methods"
  },
  conclusions: {
    label: "Conclusions",
    purpose: "The conclusion gives the warranted answer to the research questions and states the contribution to knowledge. It also shows where the claim applies and what remains open.",
    guidelines: ["Recall the research questions and answer each directly. State where the evidence leaves an answer uncertain.", "Name the original contribution to knowledge and explain what the results establish about it. Specify the settings, data, systems or assumptions that limit the claim.", "Avoid introducing new results. Identify one or two future studies that address a concrete open question or limitation and explain what they could establish."],
    examples: [["A conclusion from hypothetical findings", "In the tested desktop tasks, actionable messages increased successful recovery. The study adds evidence that specifying the correction can improve recovery in this setting. Whether the effect carries over to screen-reader use remains open.", "The conclusion answers the comparison question, names the contribution and limits its reach. A follow-up study could examine the role of focus management in screen-reader tasks."]],
    references: ["ellis", "shaw", "docherty"],
    prompt: "What would remain unresolved even if the study goes as planned?",
    stage: "final"
  },
  literature: {
    label: "Literature review",
    purpose: "Use scholarship throughout the cycle to establish the problem, justify the approach and interpret the findings. Choose a review approach that fits what you need to learn from the literature.",
    prompt: "Explain why your review approach fits the proposal. State what you searched, how you chose and synthesised the sources, and what the evidence can support.",
    stage: "problem"
  }
};

const literatureReviewTypes = [
  {
    name: "Narrative review",
    purpose: "Builds an account of a topic around concepts or debates and explains how selected work informs the research problem.",
    example: "Organise prior studies on online-form errors around message wording, placement and timing. Explain which findings motivate your design choices.",
    references: ["webster", "grant"]
  },
  {
    name: "Critical review",
    purpose: "Examines the assumptions, methods and strength of the evidence behind published claims.",
    example: "Challenge the claim that prominent messages improve recovery. Compare studies that measure whether people notice a message with studies that track whether they can correct the error.",
    references: ["grant"]
  },
  {
    name: "Integrative review",
    purpose: "Brings together different kinds of research to develop a framework, model or set of propositions.",
    example: "Combine usability experiments, accessibility studies and research on reading comprehension to propose a model of how people notice, interpret and act on form errors.",
    references: ["snyder"]
  },
  {
    name: "Scoping review",
    purpose: "Charts the breadth of evidence on a topic, including how key concepts are defined and what kinds of studies are available.",
    example: "Identify how online-form studies define successful recovery, which users and settings they cover, and what measures researchers use.",
    references: ["munn"]
  },
  {
    name: "Systematic mapping study",
    purpose: "Uses a documented search and classification scheme to show how studies are distributed across a field.",
    example: "Classify form-error studies by device, error type, recovery technique and evaluation method. Plot the counts to see which combinations have received little attention.",
    references: ["petersen"]
  },
  {
    name: "Systematic review",
    purpose: "Answers a defined question through a protocol for finding, selecting, appraising and synthesising studies. When studies provide comparable effect estimates, meta-analysis can combine them statistically.",
    example: "Compare studies of actionable and generic messages for first-time users. If the studies measure successful recovery comparably, estimate a pooled effect and examine how effects vary across studies.",
    references: ["kitchenhamreviews", "borenstein"]
  },
  {
    name: "Rapid review",
    purpose: "Streamlines specified steps of a systematic review to meet a deadline and reports how the shortcuts may affect the conclusions.",
    example: "For a form redesign decision in four weeks, focus on recent studies in selected databases. Document the limits and which evidence those limits could miss.",
    references: ["garritty"]
  },
  {
    name: "Umbrella review",
    purpose: "Synthesises existing systematic reviews and checks the quality and overlap of their evidence.",
    example: "If several systematic reviews cover error feedback, accessible forms and help during data entry, compare their conclusions and check whether they rely on the same underlying experiments.",
    references: ["fusar"]
  }
];

const citationDetails = {
  ellis:      ["Ellis, T. J., & Levy, Y.", 2008, "Framework of problem-based research: A guide for novice researchers on the development of a research-worthy problem", "Informing Science: The International Journal of an Emerging Transdiscipline", "11", "", "17–33"],
  webster:   ["Webster, J., & Watson, R. T.", 2002, "Analyzing the past to prepare for the future: Writing a literature review", "MIS Quarterly", "26", "2", "xiii–xxiii"],
  shaw:      ["Shaw, M.", 2002, "What makes good research in software engineering?", "International Journal on Software Tools for Technology Transfer", "4", "1", "1–7"],
  baptista: ["Baptista, A., Frick, L., Holley, K., Remmik, M., Tesch, J., & Åkerlind, G.", 2015, "The doctorate as an original contribution to knowledge: Considering relationships between originality, creativity, and innovation", "Frontline Learning Research", "3", "3", "55–67"],
  alvesson:  ["Alvesson, M., & Sandberg, J.", 2011, "Generating research questions through problematization", "Academy of Management Review", "36", "2", "247–271"],
  peffers:   ["Peffers, K., Tuunanen, T., Rothenberger, M. A., & Chatterjee, S.", 2007, "A design science research methodology for information systems research", "Journal of Management Information Systems", "24", "3", "45–77"],
  runeson:   ["Runeson, P., & Höst, M.", 2009, "Guidelines for conducting and reporting case study research in software engineering", "Empirical Software Engineering", "14", "2", "131–164"],
  kitchenham:["Kitchenham, B. A., Pfleeger, S. L., Pickard, L. M., Jones, P. W., Hoaglin, D. C., El Emam, K., & Rosenberg, J.", 2002, "Preliminary guidelines for empirical research in software engineering", "IEEE Transactions on Software Engineering", "28", "8", "721–734"],
  sanders:   ["Sanders, I., Pilkington, C., & Pretorius, L.", 2022, "Making research methodologies in theoretical computing explicit", "South African Computer Journal", "34", "1", "192–216"],
  teresi:    ["Teresi, J. A., Yu, X., Stewart, A. L., & Hays, R. D.", 2022, "Guidelines for designing and evaluating feasibility pilot studies", "Medical Care", "60", "1", "95–103"],
  grant:     ["Grant, M. J., & Booth, A.", 2009, "A typology of reviews: An analysis of 14 review types and associated methodologies", "Health Information & Libraries Journal", "26", "2", "91–108"],
  snyder:    ["Snyder, H.", 2019, "Literature review as a research methodology: An overview and guidelines", "Journal of Business Research", "104", "", "333–339"],
  munn: ["Munn, Z., Peters, M. D. J., Stern, C., Tufanaru, C., McArthur, A., & Aromataris, E.", 2018, "Systematic review or scoping review? Guidance for authors when choosing between a systematic or scoping review approach", "BMC Medical Research Methodology", "18", "1", "Article 143"],
  petersen:  ["Petersen, K., Vakkalanka, S., & Kuzniarz, L.", 2015, "Guidelines for conducting systematic mapping studies in software engineering: An update", "Information and Software Technology", "64", "", "1–18"],
  kitchenhamreviews: ["Kitchenham, B., Brereton, O. P., Budgen, D., Turner, M., Bailey, J., & Linkman, S.", 2009, "Systematic literature reviews in software engineering – A systematic literature review", "Information and Software Technology", "51", "1", "7–15"],
  borenstein: ["Borenstein, M., Hedges, L. V., Higgins, J. P. T., & Rothstein, H. R.", 2010, "A basic introduction to fixed-effect and random-effects models for meta-analysis", "Research Synthesis Methods", "1", "2", "97–111"],
  garritty: ["Garritty, C., Gartlehner, G., Nussbaumer-Streit, B., King, V. J., Hamel, C., Kamel, C., Affengruber, L., & Stevens, A.", 2021, "Cochrane Rapid Reviews Methods Group offers evidence-informed guidance to conduct rapid reviews", "Journal of Clinical Epidemiology", "130", "", "13–22"],
  fusar: ["Fusar-Poli, P., & Radua, J.", 2018, "Ten simple rules for conducting umbrella reviews", "Evidence-Based Mental Health", "21", "3", "95–100"],
  docherty: ["Docherty, M., & Smith, R.", 1999, "The case for structuring the discussion of scientific papers: Much the same as that for structuring abstracts", "BMJ", "318", "7193", "1224–1225"],
  denning: ["Denning, P. J., Comer, D. E., Gries, D., Mulder, M. C., Tucker, A., Turner, A. J., & Young, P. R.", 1989, "Computing as a discipline", "Communications of the ACM", "32", "1", "9–23"],
  eden: ["Eden, A. H.", 2007, "Three paradigms of computer science", "Minds and Machines", "17", "2", "135–167"],
  floyd: ["Floyd, S., & Paxson, V.", 2001, "Difficulties in simulating the Internet", "IEEE/ACM Transactions on Networking", "9", "4", "392–403"],
  saltzer: ["Saltzer, J. H., & Schroeder, M. D.", 1975, "The protection of information in computer systems", "Proceedings of the IEEE", "63", "9", "1278–1308"],
  pineau: ["Pineau, J., Vincent-Lamarre, P., Sinha, K., Larivière, V., Beygelzimer, A., d’Alché-Buc, F., Fox, E., & Larochelle, H.", 2021, "Improving reproducibility in machine learning research (a report from the NeurIPS 2019 reproducibility program)", "Journal of Machine Learning Research", "22", "164", "1–20"],
  gruber: ["Gruber, T. R.", 1993, "A translation approach to portable ontology specifications", "Knowledge Acquisition", "5", "2", "199–220"],
  mackay: ["Mackay, W. E., & Fayard, A.-L.", 1997, "HCI, natural science and design: A framework for triangulation across disciplines", "Proceedings of the Conference on Designing Interactive Systems: Processes, Practices, Methods, and Techniques", "", "", "223–234", "Association for Computing Machinery"]
};
