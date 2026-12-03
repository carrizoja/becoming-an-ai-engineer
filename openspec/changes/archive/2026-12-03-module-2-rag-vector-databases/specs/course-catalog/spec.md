# Spec Delta

## MODIFIED Requirements

### Requirement: Lessons link to runnable exercises
A lesson that has a hands-on exercise SHALL link to the exercise's location in a public repository and SHALL state which LLM access paths the exercise supports (local Ollama, own API key, or both), which programming languages the exercise is available in, and which local services it needs, if any.

#### Scenario: Lesson with an exercise
- **WHEN** a learner views a lesson that declares an exercise
- **THEN** the page shows a link to the exercise in the public repository, lists the supported LLM access paths, and lists the languages the exercise is available in

#### Scenario: Exercise that needs a local service
- **WHEN** a learner views a lesson whose exercise needs Docker
- **THEN** the exercise section states that Docker is required

#### Scenario: Lesson without an exercise
- **WHEN** a lesson declares no exercise
- **THEN** no exercise section is shown

## REMOVED Requirements

### Requirement: Launch curriculum
**Reason**: The launch is done; the published curriculum now grows module by module and is described by "Published curriculum".
**Migration**: Use "Published curriculum", which keeps Module 0 and Module 1 and adds Module 2.

## ADDED Requirements

### Requirement: Published curriculum
The course SHALL publish Module 0 (Foundations), Module 1 (Prompt Engineering), and Module 2 (RAG & Vector Databases), each with at least one lesson, in both supported languages.

#### Scenario: Production build
- **WHEN** the site is built for production
- **THEN** the course home lists exactly Module 0, Module 1, and Module 2 in that order, and each has at least one lesson available in English and Spanish
