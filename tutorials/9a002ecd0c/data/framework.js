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
      ["methods", "Methodology", 80, 65],
      ["results", "Results", 50, 90],
      ["conclusions", "Conclusions", 20, 65],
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
    purpose: "Name the area of inquiry. This gives readers the context in which the problem sits.",
    example: "Error recovery in online public-service forms.",
    prompt: "What narrower part of the topic is relevant to your study?",
    stage: "pitch"
  },
  problem: {
    label: "Research problem",
    purpose: "State what is unresolved in a specific context and why it matters. Use the literature to justify the problem and delimit what your study can address.",
    example: "It is unclear which messages help first-time users recover after a validation failure in online public-service forms.",
    prompt: "Which cited finding or limitation shows that this problem warrants investigation?",
    stage: "problem"
  },
  goal: {
    label: "Research goal",
    purpose: "State what the study intends to accomplish in response to the problem. The goal gives the research questions their direction.",
    example: "Determine which error-message features help first-time users recover from validation failures.",
    prompt: "If you achieve this goal, how will it address the problem you identified?",
    stage: "pitch"
  },
  questions: {
    label: "Research questions",
    purpose: "Turn the goal into questions that your study can answer. Where relevant, state testable hypotheses and define what would count as an answer.",
    example: "How do actionable and generic error messages differ in their effects on successful recovery and time to recovery?",
    prompt: "Could someone identify what you need to observe or establish to answer this question?",
    stage: "methods"
  },
  methods: {
    label: "Methodology",
    purpose: "Choose an approach that can answer the questions. Specify what evidence it will produce and how you will analyse it.",
    example: "Compare two message designs on equivalent form tasks and record whether participants recover and how long recovery takes.",
    prompt: "Which design decision protects the interpretation of your main result?",
    stage: "methods"
  },
  results: {
    label: "Results",
    purpose: "In the plan, specify what you expect to measure, observe, construct or prove. Describe how it would be assessed.",
    example: "For each design, use the observations to estimate recovery rates and compare time to recovery.",
    prompt: "What will you report if the results are uncertain or the expected pattern does not emerge?",
    stage: "methods"
  },
  conclusions: {
    label: "Conclusions",
    purpose: "Explain what conclusions the planned evidence could support and how they would answer your questions. State where those conclusions would stop.",
    example: "The study could support a conclusion about the effect of the message designs under the tested conditions.",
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
    references: ["peters"]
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
    references: ["aromataris"]
  }
];

const citationDetails = {
  ellis:      ["Ellis, T. J., & Levy, Y.", 2008, "Framework of problem-based research: A guide for novice researchers on the development of a research-worthy problem", "Informing Science: The International Journal of an Emerging Transdiscipline", "11", "", "17–33"],
  webster:   ["Webster, J., & Watson, R. T.", 2002, "Analyzing the past to prepare for the future: Writing a literature review", "MIS Quarterly", "26", "2", "xiii–xxiii"],
  shaw:      ["Shaw, M.", 2002, "What makes good research in software engineering?", "International Journal on Software Tools for Technology Transfer", "4", "1", "1–7"],
  sanganyado:["Sanganyado, E., Nunu, W. N., & Sanganyado, S.", 2023, "Towards a framework for embedding doctorateness in research proposals", "Innovations in Education and Teaching International", "60", "6", "930–940"],
  sandberg:  ["Sandberg, J., & Alvesson, M.", 2011, "Ways of constructing research questions: Gap-spotting or problematization?", "Organization", "18", "1", "23–44"],
  peffers:   ["Peffers, K., Tuunanen, T., Rothenberger, M. A., & Chatterjee, S.", 2007, "A design science research methodology for information systems research", "Journal of Management Information Systems", "24", "3", "45–77"],
  runeson:   ["Runeson, P., & Höst, M.", 2009, "Guidelines for conducting and reporting case study research in software engineering", "Empirical Software Engineering", "14", "2", "131–164"],
  kitchenham:["Kitchenham, B. A., Pfleeger, S. L., Pickard, L. M., Jones, P. W., Hoaglin, D. C., El Emam, K., & Rosenberg, J.", 2002, "Preliminary guidelines for empirical research in software engineering", "IEEE Transactions on Software Engineering", "28", "8", "721–734"],
  sanders:   ["Sanders, I., Pilkington, C., & Pretorius, L.", 2022, "Making research methodologies in theoretical computing explicit", "South African Computer Journal", "34", "1", "192–216"],
  teresi:    ["Teresi, J. A., Yu, X., Stewart, A. L., & Hays, R. D.", 2022, "Guidelines for designing and evaluating feasibility pilot studies", "Medical Care", "60", "1", "95–103"],
  grant:     ["Grant, M. J., & Booth, A.", 2009, "A typology of reviews: An analysis of 14 review types and associated methodologies", "Health Information & Libraries Journal", "26", "2", "91–108"],
  snyder:    ["Snyder, H.", 2019, "Literature review as a research methodology: An overview and guidelines", "Journal of Business Research", "104", "", "333–339"],
  peters:    ["Peters, M. D. J., Marnie, C., Tricco, A. C., Pollock, D., Munn, Z., Alexander, L., McInerney, P., Godfrey, C. M., & Khalil, H.", 2020, "Updated methodological guidance for the conduct of scoping reviews", "JBI Evidence Synthesis", "18", "10", "2119–2126"],
  petersen:  ["Petersen, K., Vakkalanka, S., & Kuzniarz, L.", 2015, "Guidelines for conducting systematic mapping studies in software engineering: An update", "Information and Software Technology", "64", "", "1–18"],
  kitchenhamreviews: ["Kitchenham, B., Brereton, O. P., Budgen, D., Turner, M., Bailey, J., & Linkman, S.", 2009, "Systematic literature reviews in software engineering – A systematic literature review", "Information and Software Technology", "51", "1", "7–15"],
  borenstein: ["Borenstein, M., Hedges, L. V., Higgins, J. P. T., & Rothstein, H. R.", 2010, "A basic introduction to fixed-effect and random-effects models for meta-analysis", "Research Synthesis Methods", "1", "2", "97–111"],
  garritty:  ["Garritty, C., Hamel, C., Trivella, M., Gartlehner, G., Nussbaumer-Streit, B., Devane, D., Kamel, C., Griebler, U., King, V. J., & Cochrane Rapid Reviews Methods Group.", 2024, "Updated recommendations for the Cochrane rapid review methods guidance for rapid reviews of effectiveness", "BMJ", "384", "", "Article e076335"],
  aromataris: ["Aromataris, E., Fernandez, R., Godfrey, C. M., Holly, C., Khalil, H., & Tungpunkom, P.", 2015, "Summarizing systematic reviews: Methodological development, conduct and reporting of an umbrella review approach", "International Journal of Evidence-Based Healthcare", "13", "3", "132–140"]
};
