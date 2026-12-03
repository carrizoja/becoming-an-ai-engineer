# localization Specification

## Purpose

Serves the course in US English (primary, source of truth) and Spanish, routes each language to its own URLs, and keeps learners informed when a translation is missing or behind the English source.

## Requirements

### Requirement: English is the default language without a URL prefix
The site SHALL serve US English pages at unprefixed paths and SHALL treat English as the default language.

#### Scenario: Visiting a lesson without a language prefix
- **WHEN** a learner visits `/lessons/<slug>`
- **THEN** the lesson is shown in US English and the page declares `lang="en-US"`

### Requirement: Spanish pages live under the es prefix
The site SHALL serve Spanish pages under the `/es/` path prefix, mirroring the English URL structure.

#### Scenario: Visiting a Spanish lesson
- **WHEN** a learner visits `/es/lessons/<slug>`
- **THEN** the lesson is shown in Spanish and the page declares `lang="es"`

### Requirement: Language switcher keeps the current page
Every page SHALL offer a language switcher that leads to the same page in the other language when it exists, and to that language's course home otherwise.

#### Scenario: Switching on a translated lesson
- **WHEN** a learner on `/lessons/<slug>` chooses Spanish and that lesson has a Spanish version
- **THEN** the learner lands on `/es/lessons/<slug>`

#### Scenario: Switching on an untranslated lesson
- **WHEN** a learner chooses Spanish on a lesson that has no Spanish version
- **THEN** the learner lands on the Spanish course home

### Requirement: Missing translations fall back to English with a notice
When a Spanish page is missing for a published English lesson, the site SHALL show the English content at the Spanish URL with a visible notice, in Spanish, that the translation is not available yet.

#### Scenario: Spanish URL for an untranslated lesson
- **WHEN** a learner visits `/es/lessons/<slug>` and no Spanish version exists
- **THEN** the English content is shown with a Spanish notice that the translation is pending

### Requirement: Outdated translations are flagged
A Spanish lesson SHALL record which revision of its English source it translates, and the site SHALL show a visible notice on the Spanish page when the English source has changed since then.

#### Scenario: English lesson updated after translation
- **WHEN** an English lesson changes after its Spanish version was last synced
- **THEN** the Spanish page shows a notice that the English version is newer, with a link to it

#### Scenario: Translation in sync
- **WHEN** the Spanish version records the current English revision
- **THEN** no outdated notice is shown

### Requirement: Code stays in English in both languages
Code samples, identifiers, file names, and repository links SHALL be identical in both languages; only prose and code comments are translated.

#### Scenario: Same code block in both languages
- **WHEN** a lesson's code sample is compared between its English and Spanish versions
- **THEN** the code is identical except for comments
