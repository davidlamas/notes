TUT.scenario = {
  title: "Design and test an interactive system",
  subtitle: "A team project based on how people carry out a real activity",
  intro: "Observe how people do the activity and compare the alternatives they use. Design one interaction that helps them. Test it at low fidelity, revise it in Figma and test it again. Use the evidence to explain what changed and why.",
  facts: [
    {
      label: "Group work · 40% of the final grade",
      title: "Interactive Systems Design Project",
      items: [
        "Interim submission (10%). Submit the inquiry, concept, low-fidelity prototype and first test in session 5.",
        "Report and high-fidelity prototype (20%). Submit both, including the prototype evaluation, during sessions 9 and 10.",
        "Public presentation and discussion (10%). Present and discuss your project in sessions 9 and 10."
      ]
    },
    {
      label: "Individual work · 10% of the final grade",
      title: "Individual Video Reflection on the Project",
      text: "Submit a video of up to three minutes by the end of the semester. Show what you contributed, what you learned and what you would change."
    },
    {
      label: "In the lab",
      text: "Ten lab sessions of 135 teaching minutes each. Sessions 9 and 10 are for public presentations and discussion."
    },
    {
      label: "Between labs",
      text: "Carry out your contextual inquiry and benchmarking between sessions 1 and 2. Submit assessed work in Moodle."
    }
  ],
  challenge: {
    title: "Choose a challenge",
    intro: "Start from something people do today, such as borrowing equipment, finding a quiet study space or coordinating volunteers.",
    criteria: [
      "Pick an activity you can observe and find an existing service or workaround to compare.",
      "Identify one goal and a decision, response or recovery path the system can support.",
      "Agree a scope with your lecturer that you can prototype and test twice."
    ]
  },
  model: {
    intro: "Explore the problem, decide what to focus on, try different ideas, then test and refine your design.",
    image: "assets/double-diamond.png",
    alt: "Two connected diamonds. Discover and Develop open up possibilities. Define and Deliver narrow them down.",
    credit: "The Double Diamond by Design Council",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
  },
  example: {
    title: "Example",
    subject: "Borrowing a charger between classes",
    intro: "In this fictional project, a team follows a small but familiar problem. When a laptop is running out of power, can a student find a charger and collect it before their next class?",
    stages: [
      {
        id: "discover",
        paragraphs: [
          "The team spent time at the equipment desk. One student came over just to ask if a charger was available. Another messaged a friend who was nearby. A member of staff explained that availability could change between answering a query and the student arriving. The difficulty started before the loan itself.",
          "The team compared how other services handled the same situation. One showed what was available at that moment. Another held an item for a short time and told the person when the hold would expire. That gave the team two different ways to think about the trip to the desk."
        ]
      },
      {
        id: "define",
        paragraphs: [
          "When the team compared notes, a pattern stood out. Students could usually find out whether a charger was free, but they still had to decide whether it was worth walking to the desk. The team focused on that decision and chose to explore a short hold with a collection deadline.",
          "They wrote a scenario around Inês, who has 25 minutes before a lecture. She wants to know whether she can collect a charger in time. The team mapped the steps from finding a charger to getting confirmation. If none was free, Inês would need a way to check another option. This gave the team a specific task to prototype and test."
        ]
      },
      {
        id: "develop",
        paragraphs: [
          "The team sketched a live list of available chargers and a version with a button to hold one. They made the timed hold into a paper prototype. One teammate changed the paper screens while another asked a student to find a charger they could pick up before class. The student saw ‘Available’ and stopped. They thought the charger was already reserved.",
          "In Figma, the team gave each step a distinct response. A charger could be available before the student acted. After the student placed a hold, a confirmation showed where to collect it and by what time. They built the main route and an alternative for when no charger was free."
        ]
      },
      {
        id: "deliver",
        paragraphs: [
          "In the next test, another student used the Figma prototype to complete a similar task. They distinguished a free charger from one held for them and could say when they needed to collect it. The team kept the separate confirmation. The test also prompted a question about what happens after a hold expires, so the team clarified that message and offered a way to check availability again.",
          "At the presentation, the team put the original paper screen beside the revised confirmation and explained how each test shaped the design. They still wanted to find out whether a student arriving late could recover without asking at the desk."
        ]
      }
    ]
  }
};
