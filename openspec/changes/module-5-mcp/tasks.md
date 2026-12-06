# Tasks

## 1. Spike

- [x] 1.1 Spike in the labs repository against local Ollama. Fill in the "Spike checklist" section of `design.md`:
  - Pin `mcp` and `langchain-mcp-adapters` with Module 4's LangChain pins; confirm a server built with the SDK loads through `MultiServerMCPClient` into `create_agent` over stdio and Streamable HTTP. Record whether the `mcp` v2 API (`MCPServer`, `Client`) is usable or 1.x is required.
  - Confirm Module 2's `rag` package and Module 4's agent code import from a Module 5 script with `uv run`.
  - Choose and pin the TypeScript MCP client package; confirm it lists and calls the server's tool from a script with `npx tsx`.
  - Run Module 4's `create_agent` agent on the 19 questions with the in-process tool and with the MCP tool (`llama3.1:8b`); record recall@5, hit@5, searches per question, faithfulness, refusal, and model calls and time per question for both.

## 2. Site: published curriculum

- [x] 2.1 Update the published-curriculum and course-home e2e checks for six modules (Module 5: "Model Context Protocol (MCP)" / "Protocolo de Contexto de Modelo (MCP)"). Mark the curriculum check as expected to fail until task 5.2, and the course-home check until task 4.1; verify `npm run test:e2e` shows them as expected failures.

## 3. Labs: Module 5 exercises (labs repository)

- [x] 3.1 Add `module-05-mcp` with its bootstrap module and the course server (`search_course` tool, lesson resources, `cite_sources` prompt) with in-memory tests; verify the tests pass and the tool returns the same text as Module 4's in-process tool for 3 sample queries.
- [x] 3.2 Add exercise `01-what-mcp-is`: a raw client over stdio; verify it exits 0 and prints the protocol version, capabilities, the tool list with its schema, one tool result, and the JSON-RPC messages for one call.
- [x] 3.3 Add exercise `02-building-a-server`: lists and reads the server's tools, resources, and prompt, and shows how to open it in MCP Inspector; verify it exits 0 and prints all three primitives.
- [x] 3.4 Add exercise `03-agents-as-mcp-clients`: Module 4's `create_agent` agent with the in-process tool and with the MCP tool, on the 19 questions and on `agent_tasks.json`; verify it exits 0 and prints lesson 2's metrics, the trajectory metrics, and the transport overhead for both.
- [ ] 3.5 Add exercise `04-remote-mcp` (Python over Streamable HTTP) and its TypeScript client; verify both exit 0, the server binds to `127.0.0.1` and stops at the end, and both clients answer the same question through the same server.
- [ ] 3.6 Add exercise `05-mcp-security`: tool poisoning, injection through a tool result, the allowlist and approval interceptor, prefixed tool names, and bearer-token auth; verify it exits 0, shows each attack attempt and each defense acting, and leaves Module 2's `corpus.json` unchanged.
- [ ] 3.7 Update the labs README: the Module 5 setup, pinned versions, how to run the servers, and the MCP coverage-matrix row; verify every link resolves to an existing folder.

## 4. Module 5 lessons (English)

- [ ] 4.1 Write the Module 5 module page and lessons 1-2 (What MCP is; Building an MCP server), with exercises declared (`languages: ["python"]`); remove the expected-failure marker from the course-home check; verify `npm run build`, the content-collection tests, and the course-home check pass, and every number and message matches the exercise output.
- [ ] 4.2 Write lessons 3-4 (Agents as MCP clients; Remote MCP and TypeScript; lesson 4 declares `languages: ["python", "typescript"]`); verify the build passes and every number matches the exercise output.
- [ ] 4.3 Write lesson 5 (MCP security); verify the build passes, every number matches the exercise output, and every Module 5 exercise link resolves in the labs repository.
- [ ] 4.4 Update the last-lesson navigation e2e check to Module 5's last lesson, and the cross-module check from Module 4's last lesson to Module 5's first; verify `npm run test:e2e`.

## 5. Translation

- [ ] 5.1 Translate the Module 5 page and the five lessons to Spanish with `sourceHash` recorded, using the terms from the Module 2-4 translations and keeping inline code comments in English; remove the expected-failure marker from the Spanish-availability check; verify the translation workflow test and that check pass.
- [ ] 5.2 Remove the expected-failure marker from the published-curriculum check; verify it passes.

## 6. Integration

- [ ] 6.1 Run the build, Vitest, and Playwright suites, and crawl the GitHub Pages base-path build for broken internal links; verify all pass and 0 links are broken.
- [ ] 6.2 After merge and deploy, open Module 5 on the live site in English and Spanish; confirm every lesson loads with no translation notice and every exercise link resolves.

## Workflow follow-up

- Merge the labs branch before ticking 4.3, because the lessons link to its folders on `main`.
- Task 5.1 makes the `/es/` curriculum check pass, so do 5.1 and 5.2 together.
- Archive the change with `/opsx:archive` after 6.2.
