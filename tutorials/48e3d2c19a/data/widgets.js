TUT.tools = {
  "s1": {
    "at": 1,
    "kind": "build",
    "title": "Contextual inquiry planner",
    "intro": "Draft a plan your teammate could use in the field. Refer to participant types and avoid identifying details.",
    "fields": [
      [
        "Activity to observe",
        "Returning a borrowed charger before a lecture"
      ],
      [
        "People and setting",
        "Students borrowing from the campus equipment desk"
      ],
      [
        "Question to answer",
        "How do students find out whether equipment is available?"
      ],
      [
        "What to watch for",
        "What they check, messages they see, workarounds they use"
      ],
      [
        "Neutral follow-up",
        "Can you show me what you did the last time you were unsure?"
      ]
    ]
  },
  "s2": {
    "at": 2,
    "kind": "log",
    "title": "Evidence-to-concept log",
    "intro": "Record one row per decision. Keep what you observed separate from what you think it means.",
    "fields": [
      [
        "Evidence ID and observation",
        "E01 · A student walked to the desk to check availability."
      ],
      [
        "Interpretation or need",
        "Know whether the trip is worthwhile."
      ],
      [
        "Alternatives",
        "Availability only; availability plus timed reservation."
      ],
      [
        "Concept decision",
        "Prototype a timed hold with a clear expiry."
      ],
      [
        "Question to test",
        "Do students recognise the difference between available and reserved?"
      ]
    ]
  },
  "s3": {
    "at": 2,
    "kind": "build",
    "title": "Scenario-to-story builder",
    "intro": "Turn a slice of the scenario into a story your team can use to choose a flow.",
    "fields": [
      [
        "Evidence or persona reference",
        "E01 and P01 · time-constrained borrower"
      ],
      [
        "Trigger and context",
        "A lecture starts in 25 minutes and the laptop is low on power."
      ],
      [
        "Actor",
        "Student with a short gap between lectures"
      ],
      [
        "Goal",
        "Know whether a charger will be held until I reach the desk"
      ],
      [
        "Benefit",
        "Decide whether the trip fits the time available"
      ],
      [
        "Observable completion",
        "Can indicate the pick-up time and that the hold is confirmed"
      ]
    ],
    "format": "Scenario: {1}\nAs a {2}, I want to {3}, so that I can {4}.\nCompletion: {5}\nEvidence: {0}"
  },
  "s4": {
    "at": 0,
    "kind": "prototype",
    "title": "Prototype strategy planner",
    "intro": "Choose scope and fidelity separately. Build the prototype around the question you need to answer."
  },
  "s5": {
    "at": 1,
    "kind": "log",
    "title": "Round-one observation log",
    "intro": "Add one row per useful observation. Use anonymous codes and record actions before interpretations.",
    "fields": [
      [
        "Task and participant code",
        "T01 / P3"
      ],
      [
        "Observed action",
        "Read ‘Available’ aloud and stopped before making a hold."
      ],
      [
        "Outcome and help",
        "Stopped; moderator asked what they would do next."
      ],
      [
        "Possible explanation",
        "Availability may look like confirmation."
      ],
      [
        "Change or retest question",
        "Distinguish available and held; retest identification of a confirmed hold."
      ]
    ]
  },
  "s6": {
    "at": 1,
    "kind": "log",
    "title": "Component and state inventory",
    "intro": "Record reusable pieces of the interface alongside the flows that use them.",
    "fields": [
      [
        "Component",
        "Reservation status"
      ],
      [
        "States or variants",
        "Available, held, expired, unavailable"
      ],
      [
        "Trigger and feedback",
        "After confirm, show held with collection deadline."
      ],
      [
        "Where reused",
        "Catalogue, item page and confirmation"
      ],
      [
        "Verification",
        "Check labels, state transitions and recovery from expiry."
      ]
    ]
  },
  "s7": {
    "at": 3,
    "kind": "log",
    "title": "Two-round revision log",
    "intro": "Connect the first observation, the redesign, the second observation and the claim the evidence supports.",
    "fields": [
      [
        "Round-one evidence",
        "R1-02 · Availability was read as confirmation."
      ],
      [
        "Revision",
        "Show a clear held state and an expiry time."
      ],
      [
        "Round-two evidence",
        "R2-01 · Participant read back the collection deadline."
      ],
      [
        "Comparability",
        "Same goal, different prototype fidelity and participant."
      ],
      [
        "Decision and limitation",
        "Keep the status treatment; investigate expiry recovery next."
      ]
    ]
  },
  "s8": {
    "at": 2,
    "kind": "build",
    "title": "Presentation evidence builder",
    "intro": "Draft the thread that connects one design decision to evidence. Use the report for the full record.",
    "fields": [
      [
        "Challenge in one sentence",
        "Borrowers between classes need to know whether a charger will be held."
      ],
      [
        "Key observation",
        "E01 · A student made a trip to check availability."
      ],
      [
        "Decision and prototype",
        "Prototype a timed hold with a named collection point."
      ],
      [
        "What testing changed",
        "Made availability and reservation confirmation distinct."
      ],
      [
        "Limit or next question",
        "Test recovery when a hold expires."
      ]
    ]
  }
};
