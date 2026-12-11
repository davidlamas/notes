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
    sections: [["Delimit an area you can search", ["Name the phenomenon, setting and initial unit of analysis. Packet flows, access decisions and user interactions call for different search terms and lead to different bodies of research.", "Check neighbouring vocabularies. Use the terms you find in relevant articles to revise your search and identify where two fields discuss the same phenomenon under different names.", "Set a boundary that helps you find the relevant literature. State the groups, technologies or contexts that fall within it."]]],
    examples: [
      ["Digital public services", "Narrow from digital public services to online forms and then to first-time users recovering from form-validation errors.", "This limits the service, interaction and user population. It leaves open what is unresolved about recovery."],
      ["Telecommunications", "Narrow from network performance to uplink delay for interactive applications in a shared wireless network.", "Delay, traffic type and network environment provide separate groups of search terms."]
    ],
    references: ["ellis", "webster"],
    prompt: "What narrower part of the topic is relevant to your study?",
    stage: "pitch"
  },
  problem: {
    label: "Research problem",
    purpose: "The research problem identifies something consequential that remains unresolved. It can arise from conflicting findings, a limitation of current methods, or an assumption that deserves scrutiny.",
    sections: [["Build the case for the problem", ["State the strongest relevant finding or prevailing assumption before you identify what remains open. Cite the work that establishes both the current position and its limits.", "Distinguish a practical symptom from the research problem. Slow recovery, for instance, can motivate a study. The research problem identifies which mechanism, trade-off or boundary is still poorly understood.", "Ask what would change if the uncertainty were resolved. An answer might revise an explanation, establish the conditions under which a method transfers, or provide evidence for choosing between two designs."]]],
    examples: [
      ["A measurement gap", "Suppose prior studies show that users notice messages but leave open whether the messages help first-time users correct the error.", "The unresolved issue is the relationship between noticing and correcting. The proposal needs citations for the previous measures and a reason why correction matters."],
      ["A transfer problem", "A model performs well on data from one institution, yet the evidence gives little basis for judging performance in organisations with different reporting practices.", "Specify which shift in the data could change performance and why the affected decision matters. The study could establish conditions for transfer."],
      ["An assumption worth testing", "A network model treats aggregate load as sufficient to explain delay. Two networks with similar average loads show different delay patterns during bursts.", "The discrepancy makes the aggregate-load assumption investigable. The proposed study should distinguish burstiness from other plausible explanations."]
    ],
    references: ["ellis", "alvesson", "webster"],
    prompt: "Which cited finding or limitation shows that this problem warrants investigation?",
    stage: "problem"
  },
  goal: {
    label: "Research goal",
    purpose: "The goal states what the study intends to accomplish in response to the problem. Objectives give it more detail and help determine the questions, evidence and work plan.",
    sections: [
      ["From one goal to several objectives", ["State what the study intends to establish, such as a property of a system, an explanation of a phenomenon or the conditions in which a design works.", "Give each objective a distinct purpose. One might define the property or phenomenon. Another might determine under which conditions it occurs or holds. Order the objectives so that later ones can build on what the earlier ones establish.", "Check the set by asking what knowledge would remain missing if you met all the objectives. An objective that names only an activity, such as building a prototype, should say what that activity helps establish."]]
    ],
    references: ["ellis", "baptista"],
    prompt: "If you achieve this goal, how will it address the problem you identified?",
    stage: "pitch"
  },
  questions: {
    label: "Research questions",
    purpose: "Research questions specify what the study must establish. The type of question helps you decide what evidence would count as an answer.",
    examplesHeading: "Types of research question",
    examples: [
      ["Descriptive", "Where do first-time users abandon a public-service form after a validation error?", "An answer characterises what happens. It needs a defined population and records of where users abandon the form."],
      ["Exploratory", "How do first-time users interpret validation messages when they attempt to correct an error?", "An answer describes patterns in users’ interpretations and reasoning. Observations and interviews can help elicit them."],
      ["Associational", "How is successful recovery associated with prior experience using online public-service forms?", "An observational study can estimate the association. Experience may be related to other factors, such as digital literacy."],
      ["Causal", "Does adding an actionable correction to a generic error message increase successful recovery?", "A controlled comparison can isolate the effect of the correction. Define successful recovery and the comparison conditions in advance."],
      ["Design and evaluation", "Which message and focus-management design helps users recover with a screen reader, and under what conditions?", "The study needs an explicit design rationale and evaluation in relevant tasks, with evidence of how the design performs."],
      ["Analytical", "Under which assumptions does a validation algorithm detect every violation in a specified class of form constraints?", "The answer requires a formal definition, a proof or a counterexample, and an account of the conditions under which it holds."]
    ],
    references: ["ellis", "shaw", "sanders", "alvesson"],
    sections: [["Test a question before adopting it", ["Define the terms that make a difference to the answer, including what counts as an instance and where a claim would apply. Split compound questions when their parts could receive different answers.", "Write two plausible answers and identify what would distinguish them. A question about differences may need a comparison. A question about causation needs a way to distinguish the proposed cause from alternatives.", "Use a hypothesis for a defensible prediction under specified conditions. A qualitative question can guide inquiry without predicting themes. A formal question may instead specify a conjecture and the conditions for a proof or counterexample."]]],
    prompt: "Could someone identify what you need to observe or establish to answer this question?",
    stage: "methods"
  },
  methods: {
    label: "Methodology",
    purpose: "Methodology explains why your research design can answer the questions. Methods are the procedures that produce and analyse the evidence. A thesis can combine approaches when each addresses a clear part of the argument.",
    examplesHeading: "Approaches in informatics",
    examples: [
      ["Formal reasoning and security assurance", "Test whether a model of access control enforces a stated policy.", "Define the trust assumptions and prove the target property or identify a counterexample. Implementation checks provide separate evidence about whether the model describes the deployed system.", ["sanders", "saltzer"]],
      ["Empirical comparison and AI benchmarking", "Compare two models on a classification task with separate development and evaluation data.", "Prespecify the baseline, metrics and split. Check how results change across training runs or datasets, and record what another researcher needs to repeat the comparison.", ["kitchenham", "pineau"]],
      ["Sociotechnical case study", "Study how an organisation adopts a new information system using interviews, observations and records of work.", "Bound the case and use each source to examine a different facet of the claim. An interview can establish how staff explain a practice. Observations and records can show when the practice occurs and where accounts diverge.", ["runeson", "mackay"]],
      ["Design science", "Build and evaluate an accessible error-feedback component for transaction forms.", "Specify the requirements, comparison or baseline, and criteria for judging how the artefact performs.", ["peffers", "mackay"]],
      ["Network modelling and measurement", "Compare latency under different traffic loads using a model informed by network measurements.", "Justify the model and workloads. Check whether the conclusions hold under plausible changes in the assumptions.", ["floyd"]],
      ["Knowledge engineering", "Represent public-service eligibility rules in an ontology and evaluate whether it answers the intended queries.", "Define the vocabulary, document modelling decisions, and test coverage and consistency against representative cases.", ["gruber"]],
      ["Evidence synthesis", "Conduct a systematic review of controlled studies on validation-message design.", "Specify the search, selection, appraisal and synthesis procedures, and justify the scope of the review.", ["kitchenhamreviews"]]
    ],
    references: ["denning", "eden", "shaw", "sanders"],
    sections: [["Justify the design", ["For each question, specify how you will obtain and analyse the evidence. Compare your design with a plausible alternative and identify what you would gain or lose by switching.", "Explain why the selected approach supports the kind of claim you want to make. For a proof, justify the assumptions. For a comparison, justify the baseline and conditions. For a design study, explain how the evaluation could reveal why, when and for whom the artefact works.", "When combining approaches, assign each one a distinct job and specify how you will bring the evidence together. Explain what you would do if the different lines of evidence diverge.", "Document access, ethics and data handling. Identify a dependency that could prevent the design from working and how you will check it early."]]],
    prompt: "Which design decision protects the interpretation of your main result?",
    stage: "methods"
  },
  results: {
    label: "Results",
    purpose: "Results show what the study found, produced or established. In the IRP, specify what the results will look like and how you will report them across plausible outcomes.",
    sections: [["Plan how to report the evidence", ["Choose a form of reporting for each question, such as a table, annotated theme or theorem statement. Specify what a reader would need to inspect it, including units, denominators, case identifiers or model assumptions.", "Describe how you will report incomplete observations, inconclusive estimates and exceptions. Record the analysis, data, artefact or model version that produced each output."]]],
    examples: [
      ["Empirical comparison", "For each message design, report the number of users who recovered out of the number tested, the difference between rates and the uncertainty around it.", "Show the denominator and estimate so readers can judge the magnitude and precision of the difference."],
      ["Qualitative result", "Report a pattern in how support staff resolve conflicting records, supported by observations from distinct cases and one case that diverges.", "Explain the circumstances of the divergent case. It helps readers see the conditions under which the pattern holds."],
      ["Formal result", "State which class of constraints the validator covers. Give a proof under the stated assumptions and a counterexample when an assumption is removed.", "The reader can inspect both the guarantee and its boundary."]
    ],
    references: ["shaw", "kitchenham", "sanders"],
    prompt: "What will you report if the results are uncertain or the expected pattern does not emerge?",
    stage: "methods"
  },
  discussion: {
    label: "Discussion",
    purpose: "The discussion tests interpretations of the findings. It explains how the evidence bears on competing accounts, relates them to prior research and establishes the conditions under which an interpretation is credible.",
    sections: [
      ["Compare interpretations", ["Start with a pattern in the results that calls for explanation. Set out a plausible account and a serious rival. Use the evidence that distinguishes them, such as a case where they predict different outcomes. Keep interpretations tentative where the evidence fits both.", "Use previous studies to examine a specific explanation. If findings differ, ask whether the studies used comparable measures or conditions, or whether the difference points to a boundary in the explanation itself."]],
      ["Judge the reach of the interpretation", ["Connect each important limitation to the inference it affects. Selection may change which settings the finding transfers to. A weak measure may compromise what can be inferred even in the setting studied.", "Explain the implications of the interpretation for theory, design or practice. State which implications follow from the evidence and which depend on assumptions about how another system or setting works."]]
    ],
    references: ["docherty", "shaw", "baptista"],
    prompt: "What competing explanation could fit an expected result, and how would you assess it?",
    stage: "methods"
  },
  conclusions: {
    label: "Conclusions",
    purpose: "The conclusion brings the study to a close. It answers the research questions, states the original contribution to knowledge and identifies a next research step grounded in what remains open.",
    sections: [["Close with an answer, a contribution and a next step", ["Recall each research question and answer it directly. Give the shortest qualification needed to state the answer accurately. Carry forward any limits already established in the discussion.", "State what readers now know that they could not establish from previous work. Name the contribution, such as a new guarantee or an explanation that holds under specified conditions.", "Identify the most consequential question still open. Say what a follow-up would need to establish and specify the comparison, observation or extension that could answer it."]]],
    examples: [
      ["An empirical contribution", "In the tested desktop tasks, actionable messages increased successful recovery. The study adds evidence that specifying the correction can improve recovery in this setting. A follow-up study could test whether focus management changes that effect for screen-reader users.", "The conclusion answers the comparison, names the contribution, limits its reach and ties future work to a specific uncertainty."],
      ["A formal contribution", "For the stated class of constraints, the validator detects every violation when the rule set is acyclic. The proof establishes a guarantee for that class. Extending the result to cyclic rule sets would require a different termination argument.", "The conclusion distinguishes the new guarantee from the boundary imposed by its assumptions and explains what a follow-up would need to establish."]
    ],
    references: ["ellis", "shaw", "docherty"],
    prompt: "If the study goes as planned, what contribution could you state in one sentence, and what question would remain open?",
    stage: "final"
  },
  literature: {
    label: "Literature review",
    purpose: "Use scholarship throughout the cycle to establish the problem, justify the approach and interpret the findings. Choose a review approach that fits what you need to learn from the literature.",
    sections: [
      ["Decide what the review must establish", ["A review that motivates the IRP should establish the relevant state of knowledge and the problem it leaves open. A review conducted as a study needs its own question, scope and output."]],
      ["Make the synthesis inspectable", ["Keep a record of where you searched, the terms and dates you used, and why you selected or excluded sources. Use a matrix to track the context, methods and evidence behind each major claim.", "Organise the review by concepts or claims. Compare the strength and coverage of the available evidence, then identify what remains open within the boundaries of your search."]]
    ],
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
