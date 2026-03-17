# PROJECT_CONTEXT.md

## 1. Project purpose

This prototype supports the GTI Data Hub project for Good Travel Experiences (GTE) in the context of a Master's internship in tourism and development.

The prototype must not be treated as a simple CRUD app or generic content tool. Its deeper purpose is to explore how a data hub can:
- structure raw tourism experience input into standardized records;
- preserve verifiability instead of flattening everything into promotional content;
- support comparison of proofs, indicators, and review decisions;
- prepare publication without erasing uncertainty;
- support future interoperability with partners and future distribution channels.

The project also supports a research question about how a data hub can ensure:
- verifiability of GTEs,
- comparability of proofs and indicators,
- and editorial, territorial, and partner-oriented articulation,
without weakening the credibility of the system.

## 2. Institutional distinctions

The repository may touch concepts related to multiple entities. Keep them distinct.

### Green Destinations Foundation
Associated more directly with destination-level certification and GSTC-accredited destination logic.

### Good Travel Institute
Associated more directly with Good Travel tools, guidance, experience data structuring, scans, seals, and operational logic around experiences and related data.

### Good Travel Alliance
Associated more directly with networks, visibility, promotion, travel-related circulation, and the broader ecosystem around Good Travel Experiences and guides.

If the boundary is unclear, say so explicitly. Do not invent a certainty that the repository does not support.

## 3. What a GTE means in this prototype

A GTE in this prototype is not just a marketing description of an activity.

It is treated as a structured object that may include:
- a tourism experience or activity;
- an organizational anchor;
- a destination anchor;
- practical information;
- future review and validation logic;
- evidence needs;
- publication preparation;
- and possibly relationships with other objects such as itineraries, POIs, content, KPIs, and publications.

The prototype must preserve the distinction between:
- what is declared,
- what is structured,
- what is reviewed,
- what is validated,
- and what is published.

## 4. Business objects to keep distinct

The following objects are central and must not be collapsed into one vague "experience record" when their distinction matters:
- GTE
- organization
- destination
- content
- itinerary
- POI
- evidence
- KPI
- publication
- validation or review status

The system must also distinguish between:
- unitary GTE
- composite object
- stay or package
- territorial brand
- editorial selection

## 5. Current prototype state: V0.2

The current stable baseline is V0.2.

It already includes:
- processing of raw textual input;
- structured output from processing;
- business statuses;
- review-related fields;
- quality checks;
- a split between internal summary and guide-oriented draft;
- Google Sheets persistence;
- re-reading from persistence into the UI;
- a base tab that behaves like a lightweight mini Data Hub view.

## 6. V0.2 statuses and review-oriented logic

The V0.2 baseline includes a status model intended to make data maturity and review maturity visible.

The current logic distinguishes at least:
- record status,
- review status,
- prerequisite status,
- publication status,
- evidence strength.

The current flow also includes review-oriented fields such as:
- review note,
- validation rationale,
- priority data gaps,
- evidence needed,
- internal structured summary,
- guide card draft.

These fields are not decorative. They exist to support a credible review-oriented data workflow.

## 7. Current architecture logic

The prototype currently follows a practical flow:

process -> save -> read -> display

This means:
- raw input is processed into structured output;
- structured output is persisted;
- persisted records are read back;
- the UI displays both processing-time and persistence-time data.

This architecture must remain coherent. Any meaningful new business layer should be considered across the whole chain, not in only one isolated file.

## 8. What the prototype must avoid

The prototype must not:
- invent evidence;
- fabricate sustainability claims;
- convert weak claims into strong claims;
- blur the difference between internal review and public guide publication;
- erase ambiguity for the sake of clean UI;
- become a generic travel marketing interface;
- prioritize visual polish over traceability and review credibility.

## 9. What is still limited or incomplete

The prototype remains limited in several ways:
- it is still relatively flat compared with a full relational data hub;
- some objects are not yet first-class entities;
- evidence is not yet a full lightweight object in the current baseline;
- partner interoperability remains preparatory rather than fully implemented;
- Google Sheets persistence is a prototype-layer persistence, not a final production architecture.

These limitations should be preserved as limitations, not hidden.

## 10. Likely next step: V0.3

The likely next step is to introduce a lightweight Evidence object and an evidence-oriented review flow.

The goal is not a major refactor. The goal is a minimal but credible extension of the current architecture.

That likely means:
- defining a lightweight evidence data shape;
- connecting evidence to review logic;
- exposing evidence needs and evidence records more clearly;
- preparing future comparability and review decisions without breaking V0.2.

## 11. Relationship to the research dimension

This prototype is also part of a broader academic and methodological reflection.

The underlying concern is not just "how to code a data tool," but:
- how to structure tourism experience data without flattening complexity;
- how to keep proofs and indicators comparable;
- how to preserve territorial, editorial, and partner relations;
- how to support credibility instead of content inflation.

This broader aim should inform coding choices when trade-offs appear.

## 12. Development posture expected from Codex

When working on this repository, Codex should behave like a careful technical contributor embedded in a research-oriented prototype project.

That means:
- careful with assumptions;
- explicit about missing information;
- respectful of the repository's current architecture;
- attentive to business distinctions;
- and oriented toward verifiability, reviewability, and maintainability.
