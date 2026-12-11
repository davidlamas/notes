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
    sections: [
      ["What makes a problem research-worthy?", [
        "Document what is unresolved. Start with what the best available sources establish and pinpoint where their findings, explanations or guarantees leave an important question open. A practical difficulty can provide the starting point. Identify the uncertainty about it that research could resolve.",
        "Show where the problem arises and why it matters. Specify the settings and conditions in which it is observed, who or what is affected, and what consequence follows. Cite evidence for the consequences as well as for the problem itself.",
        "Explain why it may arise. Use prior findings, a theory or a model to make a plausible account explicit. State what remains uncertain so readers can see what the investigation needs to establish.",
        "Identify what resolving it could add to knowledge. A contribution can come from filling a documented gap, testing whether a finding holds in another setting, examining an overlooked aspect in detail, or establishing why an existing solution falls short."
      ]]
    ],
    workedExamples: [
      {
        name: "Recovering from online form errors",
        blocks: [
          ["Documented problem", "Usability studies of multi-step public-service forms report that users notice highlighted validation messages. Those studies rarely measure whether first-time users can make the required correction and continue.", "The gap concerns what the studies measure. Cite the studies that demonstrate noticeability and show how they measure recovery, if at all."],
          ["Context and consequences", "The distinction matters when a failed submission returns a user to a form with several possible errors. Someone unfamiliar with the service can see the warning and still be unable to complete the application.", "This identifies the users, the point of failure and the consequence. Use observations or service records that link unresolved errors to incomplete submissions."],
          ["Conceptual basis", "Message salience can draw attention to a problem. Recovery also depends on whether the message gives users enough information to locate the error and work out how to correct it.", "This separates two plausible mechanisms. Connect them to research on attention and feedback so the distinction can guide a comparison."],
          ["Contribution to knowledge", "Establishing when specific correction guidance improves recovery would clarify what makes validation feedback effective for first-time users of multi-step forms.", "The contribution addresses the gap between noticing and correcting. A study could establish whether and under what conditions the distinction changes outcomes."]
        ]
      },
      {
        name: "Transferring a service-triage model between organisations",
        blocks: [
          ["Documented problem", "Published evaluations of a model for prioritising service requests report good performance on held-out records from the organisation that trained it. Whether that performance transfers to organisations that record and label requests differently remains open.", "The evidence establishes performance within one setting and leaves transfer uncertain. Cite the evaluations and compare how their source and target organisations define and record urgent cases."],
          ["Context and consequences", "An organisation that uses the model to route requests may miss urgent cases if the scores lose their meaning when it applies local thresholds.", "This names the decision affected by transfer and the consequence that matters. Use triage records or audits to establish the importance of missed urgent cases in the proposed settings."],
          ["Conceptual basis", "A recorded priority can reflect a local escalation rule as well as the actual urgency of a request. Differences in that rule could change the relationship between the model’s inputs and the priority labels.", "This identifies a specific feature of the data-generating process that could explain poor transfer. Document the labelling rules and establish whether the records support the comparison."],
          ["Contribution to knowledge", "Repeating the evaluation in organisations with different escalation rules could establish under which labelling conditions the model transfers and when local revalidation is needed.", "Replication tests a boundary of the existing result. Explaining that boundary would give others a basis for judging transfer to another organisation."]
        ]
      },
      {
        name: "Explaining uplink delay under bursty traffic",
        blocks: [
          ["Documented problem", "A model for shared wireless uplinks uses mean offered load to estimate delay and fits measurements under steady traffic. Tests at comparable mean loads show longer delays among the slowest transmissions when traffic arrives in bursts.", "This specifies a discrepancy between a model and measurements. Cite the model’s assumptions and the tests, checking that the loads and network conditions are comparable."],
          ["Context and consequences", "The discrepancy matters for interactive applications that operate under a delay budget. Short peaks can push a share of transmissions past that budget even where the mean delay looks acceptable.", "This identifies an operating condition and ties the discrepancy to missed deadlines. Use measurements and documented delay requirements to establish the consequence."],
          ["Conceptual basis", "Bursts can create queues that take time to drain. Two traffic patterns with similar mean loads could therefore produce different upper-percentile delays, depending on how closely their bursts arrive.", "Queue formation offers an explanation with observable consequences. Use queueing research to support it and consider other plausible causes, such as changes in scheduling."],
          ["Contribution to knowledge", "Establishing when burst structure explains upper-percentile delay would delimit the conditions under which the mean-load model is adequate and inform how workloads are represented in future evaluations.", "The study tests the limits of an assumption and could identify a workload property that needs to be represented to make the model useful."]
        ]
      }
    ],
    references: ["ellis", "alvesson", "webster"],
    prompt: "What evidence documents the problem, which decision or understanding does it affect, and what would resolving it add to knowledge?",
    stage: "problem"
  },
  goal: {
    label: "Research goal",
    purpose: "The research goal is a statement of what the study aims to establish, explain, design or evaluate in response to a research problem. It defines what the inquiry will cover and what achieving it would mean.",
    sections: [
      ["Formulate the goal", [
        "Start with what remains unresolved in the research problem. State in one sentence what your study aims to establish about it. Specify the population, system, setting or assumptions that set the limits of the inquiry.",
        "If the work involves building a prototype, name what designing, using or evaluating it will help you establish. If the goal is to determine whether a design improves an outcome, reliable evidence of little or no improvement can fulfil that goal.",
        "Use specific objectives when the goal requires several distinct results. For example, one objective might characterise a problem and another assess whether a design addresses it."
      ]],
      ["How the goal and research questions relate", [
        "The goal is a statement of what the inquiry aims to achieve. A research question asks what the study needs to find out to achieve it. One focused question may be enough. Use several when the goal requires distinct answers.",
        "Start from the goal and ask which questions need answers. For each question, identify the part of the goal it serves and what evidence would count as an answer.",
        "Then work back from the questions. Imagine you have credible answers to all of them. If part of the goal remains uncovered, add or revise a question. If the study can support only a narrower conclusion, revise the goal and check the questions again."
      ]]
    ],
    examplesHeading: "Examples of research goals",
    examples: [
      ["Compare two designs · Error recovery in public-service forms", "Determine whether adding actionable correction guidance to a generic validation message improves successful recovery for first-time users of public-service forms.", "The question asks whether more first-time users correct the error and continue without help when the message includes correction guidance. Compare otherwise equivalent messages on the same form tasks. If you can observe only whether users notice the message, you can answer a question about noticeability. Achieving the stated goal requires observing recovery."],
      ["Test transfer across settings · Service triage", "Determine how often a triage model trained in one organisation misses urgent requests when used in two other organisations, and assess how differences in urgency labels affect that comparison.", "Two questions are needed. How often does the model miss urgent cases in each organisation at the same decision threshold? How does that comparison change when the same urgency criteria are applied to a sample of cases in each setting? The first shows performance under local definitions. The second tests how much the comparison depends on those definitions."],
      ["Develop and evaluate a design · Doctoral supervision handovers", "Develop and evaluate a shared handover view that helps doctoral supervisors identify unresolved decisions and who should act next after a progress review.", "Ask what information supervisors need to reconstruct an unresolved decision. Then ask how accurately they identify the next action and its owner using the prototype in realistic handover scenarios. The first answer informs the design. The second tests whether it addresses the problem. Sustained use would require evidence from actual handovers over time."],
      ["Establish a formal result · Waiting times in a shared uplink", "Establish an upper bound on the waiting time of interactive packets in a shared uplink queue with priority scheduling, under a stated model of arrivals and service.", "Ask how the bound depends on the maximum burst size and the minimum service available to interactive traffic. A proof establishes the guarantee under explicit assumptions. A counterexample can show where a stronger guarantee would fail. If the proof covers only a restricted class of arrival patterns, make that restriction explicit in the goal."]
    ],
    references: ["ellis", "baptista"],
    prompt: "Write your goal in one sentence. For each research question, say what its answer would establish. If every question were answered well, would you have achieved the goal you stated?",
    stage: "pitch"
  },
  questions: {
    label: "Research questions",
    purpose: "Research questions specify what the study needs to find out to achieve its goal. Each answer should establish something the goal requires. The type of question helps you decide what evidence would count as an answer.",
    examplesHeading: "Types of research question",
    examples: [
      ["Descriptive", "Where do first-time users abandon a public-service form after a validation error?", "An answer characterises what happens. It needs a defined population and records of where users abandon the form."],
      ["Exploratory", "How do first-time users interpret validation messages when they attempt to correct an error?", "An answer describes patterns in users’ interpretations and reasoning. Observations and interviews can help elicit them."],
      ["Associational", "How is successful recovery associated with prior experience using online public-service forms?", "An observational study can estimate the association. Experience may be related to other factors, such as digital literacy."],
      ["Causal", "Among first-time users of public-service forms, does adding actionable correction guidance to a generic validation message improve successful recovery?", "A controlled comparison can isolate the effect of the correction. Define successful recovery and the comparison conditions in advance."],
      ["Design and evaluation", "Which message and focus-management design helps users recover with a screen reader, and under what conditions?", "The study needs an explicit design rationale and evaluation in relevant tasks, with evidence of how the design performs."],
      ["Analytical", "Under which assumptions does a validation algorithm detect every violation in a specified class of form constraints?", "The answer requires a formal definition, a proof or a counterexample, and an account of the conditions under which it holds."]
    ],
    references: ["ellis", "shaw", "sanders", "alvesson"],
    sections: [
      ["From the research questions back to the goal", [
        "For each question, name the part of the goal its answer would advance. Reword or remove questions whose answers would have no bearing on the goal.",
        "Read the questions as a set. If all were answered, what part of the goal would still be open? Add or revise a question if you can obtain the missing evidence. If the study can answer only a narrower question, narrow the goal and review the whole set again."
      ]],
      ["Test a question before adopting it", ["Define the terms that make a difference to the answer, including what counts as an instance and where a claim would apply. Split compound questions when their parts could receive different answers.", "Write two plausible answers and identify what would distinguish them. A question about differences may need a comparison. A question about causation needs a way to distinguish the proposed cause from alternatives.", "Use a hypothesis for a defensible prediction under specified conditions. A qualitative question can guide inquiry without predicting themes. A formal question may instead specify a conjecture and the conditions for a proof or counterexample."]]],
    prompt: "What would each answer contribute to the goal? What would remain unresolved even if every question were answered?",
    stage: "methods"
  },
  methods: {
    label: "Methodology",
    purpose: "Methodology explains why your research design can answer the questions. Methods are the procedures that produce and analyse the evidence. A thesis can combine approaches when each addresses a clear part of the argument.",
    examplesHeading: "Approaches in informatics",
    examples: [
      ["Formal reasoning and security assurance", "Test whether a model of access control enforces a stated policy.", "Define the trust assumptions and prove the target property or identify a counterexample. Implementation checks provide separate evidence about whether the model describes the deployed system.", ["sanders", "saltzer"]],
      ["Empirical comparison and benchmarking", "Compare two models on a classification task with separate development and evaluation data.", "Prespecify the baseline, metrics and split. Check how results change across training runs or datasets, and record what another researcher needs to repeat the comparison.", ["kitchenham", "pineau"]],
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
      ["What is enough for the IRP?", [
        "A focused preliminary search, sometimes called a “quick and dirty” literature review, or a small scoping study is sufficient at the proposal stage. Use a focused search to check whether your question has already been answered. Use a scoping study when you need to map the concepts, settings or kinds of evidence before narrowing the problem.",
        "Use the strongest relevant work to show what is known, what remains unresolved and why it matters. Look for credible findings that could contradict your framing, and explain how the evidence informs your proposed approach. Limit claims about gaps to the literature you have examined.",
        "When a literature review is itself a research output, outline its question, scope and method in the IRP."
      ]],
      ["Make the synthesis inspectable", ["Keep a record of where you searched, the terms and dates you used, and why you selected or excluded sources. Use a matrix to track the context, methods and evidence behind each major claim.", "Organise the review by concepts or claims. Compare the strength and coverage of the available evidence, then identify what remains open within the boundaries of your search."]],
      ["Review how others have studied the problem", [
        "A more extensive review can examine the methodological toolbox used to address the research problem. Compare the relevant designs, definitions, measures, datasets, instruments, benchmarks or ways of validating results. Ask what each approach could establish and how its assumptions limited the conclusions.",
        "Use that comparison to justify which methods you will adopt or adapt, which limitations your design should address, and what evidence your chosen approach can provide."
      ]]
    ],
    references: ["mitchell", "arksey", "levy"],
    prompt: "Which sources establish the problem, what do they leave open, and how has prior work informed your choice of methods?",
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
    references: ["arksey", "munn"]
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
  mitchell:   ["Mitchell, M.", 2017, "In and out of the rabbit hole: Unpacking the research proposal", "Evidence Based Library and Information Practice", "12", "2", "65–67"],
  arksey:     ["Arksey, H., & O’Malley, L.", 2005, "Scoping studies: Towards a methodological framework", "International Journal of Social Research Methodology", "8", "1", "19–32"],
  levy:       ["Levy, Y., & Ellis, T. J.", 2006, "A systems approach to conduct an effective literature review in support of information systems research", "Informing Science: The International Journal of an Emerging Transdiscipline", "9", "", "181–212"],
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
