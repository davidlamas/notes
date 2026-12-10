"use strict";

// Coordinates place the labelled controls over the adapted cycle diagram.
const researchDiagrams = {
  cycle: {
    title: "Problem-based research cycle",
    figure: 1,
    page: 3,
    nodes: [
      ["goal", "Goals", 50, 9],
      ["questions", "Research questions", 76, 25],
      ["methods", "Methodology", 80, 65],
      ["results", "Results", 50, 87],
      ["conclusions", "Conclusions", 20, 65],
      ["problem", "Research problem", 50, 46],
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
    purpose: "Use scholarship throughout the cycle to establish the problem, justify the approach and interpret the findings.",
    example: "Prior work on error recovery helps justify both the two designs and the measures chosen to compare them.",
    prompt: "Which papers support each major decision in your plan, and what do they actually establish?",
    stage: "problem"
  }
};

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
  teresi:    ["Teresi, J. A., Yu, X., Stewart, A. L., & Hays, R. D.", 2022, "Guidelines for designing and evaluating feasibility pilot studies", "Medical Care", "60", "1", "95–103"]
};
