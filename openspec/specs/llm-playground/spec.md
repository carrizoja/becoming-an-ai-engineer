# llm-playground Specification

## Purpose

Lets learners run lesson prompts against a real model from the lesson page, at no cost to the course, using either a local Ollama model or their own provider API key that never leaves their browser.

## Requirements

### Requirement: Playground runs a prompt and shows the response
A lesson MAY embed a playground; an embedded playground SHALL let the learner edit the prompt, run it against the selected model, and see the response streamed as it arrives.

#### Scenario: Running a prompt
- **WHEN** a learner with a working model connection edits the prompt and runs it
- **THEN** the response appears in the playground progressively until it completes

### Requirement: Ollama is the default provider
The playground SHALL select local Ollama as the provider by default, so a learner can use it without any API key.

#### Scenario: First visit
- **WHEN** a learner opens a playground for the first time in a session
- **THEN** Ollama is the selected provider and no API key is requested

### Requirement: Learner can choose a hosted provider with their own key
The playground SHALL let the learner switch to a supported hosted provider and enter their own API key for it.

#### Scenario: Switching to a hosted provider
- **WHEN** a learner selects a hosted provider
- **THEN** the playground asks for that provider's API key before running prompts

### Requirement: API keys never leave the learner's browser except to the chosen provider
An API key entered in the playground SHALL be sent only to the selected provider's API and SHALL NOT be sent to any course server, analytics service, or other third party.

#### Scenario: Running with a hosted provider key
- **WHEN** a learner runs a prompt with a hosted provider key
- **THEN** the only request carrying the key is the request to that provider's API

### Requirement: API keys last only for the browser session
The playground SHALL keep an entered API key only for the current browser session, SHALL let the learner clear it at any time, and SHALL tell the learner where the key is kept.

#### Scenario: Closing the browser tab
- **WHEN** a learner closes the tab and opens the site again in a new session
- **THEN** the playground no longer has the key and asks for it again

#### Scenario: Clearing the key
- **WHEN** a learner clears the key
- **THEN** the key is removed immediately and the next hosted run asks for it again

### Requirement: Unreachable Ollama shows setup guidance
When Ollama is selected and cannot be reached from the browser, the playground SHALL explain how to start Ollama and allow the course site's origin, and SHALL offer the option of using a hosted provider key instead.

#### Scenario: Ollama not running or blocking the site
- **WHEN** a learner runs a prompt with Ollama selected and the local Ollama server does not respond or rejects the request
- **THEN** the playground shows setup steps, including the origin setting, and offers to switch to a hosted provider

### Requirement: Provider errors are shown, not hidden
When the selected provider returns an error, the playground SHALL show the learner a readable message that identifies the cause category (invalid key, rate limit, model not found, network), without exposing the API key.

#### Scenario: Invalid key
- **WHEN** a learner runs a prompt with an invalid key
- **THEN** the playground says the key was rejected by the provider and does not display the key
