# learner-progress Specification

## Purpose

Lets learners mark lessons as complete and see their own progress through the course: on a dashboard, on module pages, and on the course home. Progress is kept only in the learner's browser.

## Requirements

### Requirement: Mark a lesson as complete
Every lesson page SHALL let the learner mark the lesson as complete and undo that, and SHALL show whether the lesson is currently completed.

#### Scenario: Learner completes a lesson
- **WHEN** a learner selects "Mark as complete" on a lesson they have not completed
- **THEN** the lesson is recorded as completed and the control shows it as completed with an option to undo

#### Scenario: Learner undoes a completion
- **WHEN** a learner selects undo on a completed lesson
- **THEN** the lesson is no longer recorded as completed and the control offers "Mark as complete" again

#### Scenario: Completion carries across languages
- **WHEN** a learner completes a lesson in English and then opens the same lesson in Spanish
- **THEN** the Spanish page shows the lesson as completed

### Requirement: Progress stays in the learner's browser
The site SHALL store progress only in the learner's browser and SHALL NOT send it to any server.

#### Scenario: Progress survives a new visit
- **WHEN** a learner completes a lesson, closes the browser, and opens the site again in the same browser
- **THEN** the lesson is still shown as completed

#### Scenario: No progress data leaves the browser
- **WHEN** a learner marks lessons complete and opens the dashboard
- **THEN** no network request carries progress data

#### Scenario: Browser storage is unavailable
- **WHEN** the browser blocks storage
- **THEN** the lesson page states that progress cannot be saved in this browser, and the page still works

### Requirement: Progress dashboard
The site SHALL provide a progress dashboard in each supported language that shows overall course progress, progress per published module in curriculum order, and where to continue.

#### Scenario: Learner with some lessons completed
- **WHEN** a learner who completed some lessons opens the dashboard
- **THEN** it shows the number of completed published lessons out of all published lessons, each published module with its completed and total lesson counts in module order, and a "Continue" link to the first published lesson in curriculum order that is not completed

#### Scenario: New learner
- **WHEN** a learner who completed no lessons opens the dashboard
- **THEN** it shows 0 completed lessons and a "Continue" link to the first lesson of the course

#### Scenario: Course completed
- **WHEN** a learner has completed every published lesson
- **THEN** the dashboard shows that the course is complete and no "Continue" link

#### Scenario: Removed or unpublished lessons are ignored
- **WHEN** the stored progress contains a lesson that is no longer published
- **THEN** that lesson is not counted in any total

#### Scenario: Learner resets progress
- **WHEN** a learner selects "Reset progress" and confirms
- **THEN** every lesson is shown as not completed; and if the learner cancels, nothing changes

### Requirement: Completion shown on course pages
Module pages SHALL mark each completed lesson, and the course home SHALL show each module's completed and total lesson counts. The site header SHALL link to the progress dashboard in the current language.

#### Scenario: Module page
- **WHEN** a learner opens a module page after completing one of its lessons
- **THEN** that lesson is marked as completed and the others are not

#### Scenario: Course home
- **WHEN** a learner opens the course home after completing two lessons of Module 1
- **THEN** Module 1 shows 2 completed out of its published lesson count

#### Scenario: Header link
- **WHEN** a learner on a Spanish page selects the progress link in the header
- **THEN** the Spanish progress dashboard opens
