# course-catalog Specification

## Purpose

Organizes the course into ordered modules and lessons so learners can find, read, and follow lessons in sequence and reach the runnable exercise behind each lesson.

## Requirements

### Requirement: Course home lists modules in order
The site SHALL provide a course home page that lists every published module in curriculum order, showing each module's number, title, and short summary.

#### Scenario: Learner opens the course home
- **WHEN** a learner visits the course home page
- **THEN** the page lists the published modules in ascending module number, each with its number, title, and summary

#### Scenario: Unpublished module is hidden
- **WHEN** a module exists in the source but is marked as not published
- **THEN** the module does not appear on the course home page and its pages are not built

### Requirement: Module page lists its lessons in order
Each module SHALL have a page that lists its lessons in their defined order, with each lesson's title and estimated reading time.

#### Scenario: Learner opens a module
- **WHEN** a learner opens the page for Module 1
- **THEN** the page lists every published lesson of Module 1 in its defined order, each with its title and estimated reading time

### Requirement: Lesson page navigation
Each lesson page SHALL link to the previous and next lessons in curriculum order, crossing module boundaries, and SHALL link back to its module page.

#### Scenario: Last lesson of a module
- **WHEN** a learner is on the last lesson of Module 0
- **THEN** the "next" link points to the first lesson of Module 1

#### Scenario: First lesson of the course
- **WHEN** a learner is on the first lesson of Module 0
- **THEN** no "previous" link is shown and the module link points to Module 0

### Requirement: Lessons link to runnable exercises
A lesson that has a hands-on exercise SHALL link to the exercise's location in a public repository and SHALL state which LLM access paths the exercise supports (local Ollama, own API key, or both).

#### Scenario: Lesson with an exercise
- **WHEN** a learner views a lesson that declares an exercise
- **THEN** the page shows a link to the exercise in the public repository and lists the supported LLM access paths

#### Scenario: Lesson without an exercise
- **WHEN** a lesson declares no exercise
- **THEN** no exercise section is shown

### Requirement: Launch curriculum
At launch the course SHALL publish Module 0 (Foundations) and Module 1 (Prompt Engineering), each with at least one lesson, in both supported languages.

#### Scenario: Launch build
- **WHEN** the site is built for launch
- **THEN** the course home lists exactly Module 0 and Module 1, and each has at least one lesson available in English and Spanish
