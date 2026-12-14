export const guideEffective = "7 December 2026";

export const quickDecisions = [
  ["Architecture", "Put required steps in a workflow. Give an agent room to choose where research or diagnosis is open-ended."],
  ["Integration", "Collect the full response, inspect its stop reason, and return tool results with the matching IDs."],
  ["Claude Code", "Check effective settings and instruction scope. Use a hook when a check must run at a particular event."],
  ["Evaluation", "Measure representative cases. Use code for exact checks and calibrate subjective judges against people."],
  ["Optimization", "Find the main cost or latency driver before changing models, caching inputs, or batching work."],
  ["Context", "Carry forward constraints and evidence. Validate output shape, values, and citation support separately."],
  ["Security", "Treat external content as data. Enforce permission and approval in the application before an action."],
  ["Tools and MCP", "Choose the smallest suitable capability, describe its inputs precisely, and make errors actionable."],
] as const;

export const foundations = [
  ["Model and API", "The model generates a response. Your application uses the Messages API to send instructions and context and to receive text or structured content blocks."],
  ["Claude surfaces", "Claude.ai is a chat surface. Claude Code is a development tool. The Agent SDK helps apps run agents, and Managed Agents supplies hosted execution and sessions. Check what each surface actually sends or can access."],
  ["Harness and agent loop", "The harness is the runtime that gives a model tools, handles their results, and decides when the loop must stop."],
  ["Tool, Skill, and MCP", "A tool performs an operation. A Skill packages reusable instructions. MCP standardizes how clients connect to servers that expose tools, resources, and prompts."],
  ["Tokens and context", "Tokens are units of model input and output. The context window limits what can fit, while the output budget limits what can be generated in a response."],
  ["Regression and grounding", "A regression is a previously working behavior that breaks after a change. Grounding means tying a claim to approved evidence supplied to the model."],
] as const;

export const twoDayPlan = [
  {
    day: "Day 1",
    title: "Learn the core decisions",
    steps: [
      "Spend 75 minutes on Messages API and agent loops. Trace a streaming turn and two tool results from request to final answer.",
      "Spend 60 minutes on prompt and context engineering plus model selection. Sketch a layered cache and explain when a batch is appropriate.",
      "Do a ten-question practice round. For each miss, write the constraint you overlooked and the evidence that identifies the fix.",
    ],
  },
  {
    day: "Day 2",
    title: "Close gaps and rehearse",
    steps: [
      "Spend 75 minutes on Claude Code, evals, security, and MCP. Explain one practical decision for each without looking at the notes.",
      "Take the 120-minute mock if time allows. Otherwise do the recall scenarios, then a ten-question round and review the mistakes.",
      "Finish with the five-minute review. Recheck weak domains, required answer counts, and the official exam guide’s day-of instructions.",
    ],
  },
] as const;

type Source = { label: string; url: string };
type ObjectiveNote = { lesson: number; points: readonly string[]; cue: string };
type DomainNotes = { id: string; shortName: string; objectives: readonly ObjectiveNote[]; sources: readonly Source[] };

export const domainNotes: readonly DomainNotes[] = [
  {
    id: "agents", shortName: "Agents", objectives: [
      { lesson: 0, points: [
        "Use a workflow for fixed order, predictable decisions, approval gates, and an audit trail. Use an agent when the best next step depends on discoveries, and set limits on time, actions, and tools.",
        "Split independent research into subagents with narrow instructions. Have the orchestrator pass requirements and gather compact results. Use one agent when a task depends on shared context and frequent coordination.",
        "Choose deployment independently. A self-hosted harness gives your team control over runtime and integrations. Managed Agents supplies hosted execution and session infrastructure when you want less runtime maintenance.",
      ], cue: "A regulated expense approval follows a workflow. A bounded research agent can look up policy exceptions inside one stage." },
      { lesson: 1, points: [
        "Give each specialist one task, a narrow tool list and a clear return format. The orchestrator should retain the goal and decide when to stop. Pass back findings and evidence so a long investigation stays out of the main conversation.",
        "The loop is request, tool proposal, application validation and execution, tool result, then another model turn or a final answer. A tool schema describes an operation and the harness connects it to running code.",
        "Give Agent SDK agents a task, instructions, and a scoped tool set. Use a lifecycle hook for a check that must run on a particular event, such as validating an action immediately before execution.",
      ], cue: "When a check must always run, look for an application gate or hook at the right event." },
      { lesson: 2, points: [
        "Inspect the trace for repeated tool calls, unchanged inputs, lost constraints, and failed handoffs. Stop when the goal is met and set a finite iteration or time limit for cases that never resolve.",
        "Use subagent isolation when unrelated investigation fills the main context, compact relevant findings when history grows, and persist verified facts or task state when a later session needs them.",
      ], cue: "A lookup succeeded three times. Check completion and stop the loop before tuning cost or retry settings." },
    ],
    sources: [
      { label: "Agent SDK loop", url: "https://code.claude.com/docs/en/agent-sdk/agent-loop" },
      { label: "Managed Agents", url: "https://platform.claude.com/docs/en/managed-agents/overview" },
      { label: "Workflow and agent patterns", url: "https://www.anthropic.com/research/building-effective-agents" },
    ],
  },
  {
    id: "integration", shortName: "Integration", objectives: [
      { lesson: 3, points: [
        "For vision, send the actual image in an image block with a supported source. A path on the user’s laptop is just text. Label images when asking Claude to compare them.",
        "Supply model, output budget, and messages. Set system instructions in the top-level system field. Carry required conversation history or use the appropriate session mechanism for the surface.",
        "For client tools, keep the assistant tool_use blocks in history. In the immediately following user turn, put matching tool_result blocks first, using each tool_use_id. Group parallel results in that turn and match by ID instead of arrival order.",
        "While streaming, assemble blocks by index, collect argument fragments, capture stop_reason from message_delta, and finish on message_stop. Treat content_block_stop as the end of one block. A dropped connection or stream error needs its own incomplete or error path.",
        "Read stop_reason before acting. end_turn ends the turn, stop_sequence marks your cutoff and tool_use may require client results. For pause_turn, continue with the returned assistant content. Handle refusal separately from successful output.",
        "Both max_tokens and model_context_window_exceeded can leave incomplete output. For the first, consider a larger output budget if space allows. For the second, free context by removing or summarizing earlier material. Never execute partial tool arguments.",
        "Choose real-time Messages for interactive work and streaming for incremental display. Use Message Batches for delay-tolerant workloads, match results by custom_id, and handle each item’s result. Supply images as supported image blocks and check model support for thinking and structured output options.",
      ], cue: "A response ends after the text block and the tool has not run. Follow the message-level events and inspect the stop reason before marking the turn complete." },
      { lesson: 4, points: [
        "Draw the application boundary. Browser state, IDE context, uploaded files, conversation history, and databases reach the model only when that surface or integration supplies them through an authorized path.",
        "Validate required inputs before sending, choose what belongs in the session, and define what context may cross tenants or data boundaries. Resume the intended session or reconstruct its verified state when continuity matters.",
        "When deploying through a cloud provider, use that provider’s authentication, model IDs, and regional availability. Check feature support, request limits, and data-handling requirements on the actual deployment path.",
      ], cue: "If the interface remembers a selection but Claude forgets it, inspect the request or session context before changing the prompt." },
      { lesson: 5, points: [
        "Record the resolved model, API version where relevant, prompt revision, tools and schemas, plugin dependencies, and settings in each environment. Pin compatible versions where reproducibility matters and evaluate candidate changes before release.",
        "Use CLAUDE.md for project instructions, settings.json for runtime configuration, and CI to run repeatable checks with scoped credentials. Compare tested settings with deployed ones when only production fails.",
      ], cue: "Staging works and production drifts. Compare the resolved deployment and tested versions before rewriting instructions." },
      { lesson: 6, points: [
        "Streaming usage is cumulative. If two message_delta events report 24 and then 40 output tokens, record 40. Adding them double counts the first 24. An HTTP 200 can still be followed by a stream error.",
        "Fix malformed or unauthorized requests before retrying. For 429, honor retry-after when provided and reduce request pressure. For temporary 5xx or 529 overload, use bounded backoff with jitter. Check timeouts and the SDK’s built-in retry policy so retry layers do not multiply.",
        "Keep consequential tool actions idempotent or reconcile their status before retrying an ambiguous timeout. Track request IDs, stop reasons, and where the integration failed. Handle errors that arrive after a stream starts.",
        "Upload reusable files, reference file_id in the appropriate supported block, and check the actual format and model capability. Use document blocks for supported documents, image blocks for images, and extraction or a suitable tool for other formats.",
      ], cue: "If a PDF works but another format fails, verify ingestion and the content block before changing models or sending retries." },
    ],
    sources: [
      { label: "Streaming events", url: "https://platform.claude.com/docs/en/build-with-claude/streaming" },
      { label: "Tool calls and results", url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls" },
      { label: "Stop reasons", url: "https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons" },
      { label: "API errors", url: "https://platform.claude.com/docs/en/api/errors" },
      { label: "Batches", url: "https://platform.claude.com/docs/en/build-with-claude/batch-processing" },
      { label: "Files API", url: "https://platform.claude.com/docs/en/build-with-claude/files" },
    ],
  },
  {
    id: "claude-code", shortName: "Claude Code", objectives: [
      { lesson: 7, points: [
        "Shared settings live in .claude/settings.json, personal project overrides in .claude/settings.local.json and user defaults in ~/.claude/settings.json. Check the effective permissions as well as the file you edited. Permission lists can merge.",
        "For CI events, try claude -p --output-format stream-json --verbose \"Summarize this diff\" with the diff on stdin. Add --include-partial-messages for incremental updates. For one final machine-readable result, choose --output-format json.",
        "For an ordinary settings key, check managed policy, command-line or session overrides, local project settings, shared project settings, and user settings in that order. Collections and managed security settings have specific merge and precedence rules.",
        "CLAUDE.md supplies instructions. Check which project, user, or nested files have loaded and resolve contradictory guidance. Enforce access with settings and permission rules, and use a planning mode for review without edits when appropriate.",
        "Use --resume for an intended session, /context to inspect usage, and /compact to summarize history. For CI, use non-interactive print mode (-p) with json for a result or stream-json for events. Verify which credentials, settings, and installed extensions apply on the selected surface.",
      ], cue: "A shared CLAUDE.md describes a command but one developer gets a permission denial. Inspect effective permission rules and managed policy." },
      { lesson: 8, points: [
        "Use a Skill or reusable slash workflow for repeatable guidance, a rules file for scoped standing instructions, and a hook for a lifecycle action that needs executable enforcement or feedback.",
        "Use a subagent for specialist work in a separate context with its own tool scope. Use a plugin to distribute a tested bundle of related extensions, and document its dependencies and versions.",
        "Choose an event with the desired effect. A correctly configured PreToolUse hook can block a call before it runs. PostToolUse is appropriate for observing or checking completed tool actions.",
      ], cue: "Automatic validation before a consequential action belongs at the execution boundary. A team release checklist belongs in reusable guidance." },
    ],
    sources: [
      { label: "Settings and precedence", url: "https://code.claude.com/docs/en/settings" },
      { label: "Memory and instructions", url: "https://code.claude.com/docs/en/memory" },
      { label: "Permissions", url: "https://code.claude.com/docs/en/permissions" },
      { label: "Hooks", url: "https://code.claude.com/docs/en/hooks" },
      { label: "CLI reference", url: "https://code.claude.com/docs/en/cli-reference" },
    ],
  },
  {
    id: "evaluation", shortName: "Evals", objectives: [
      { lesson: 9, points: [
        "Grade the outcome separately from the transcript. If the assistant says a booking succeeded, check for the correct reservation in the test database. Review the trace to explain failures. Reset state between trials.",
        "Define a target such as valid, correctly grounded claims. Build a versioned golden set with representative, boundary, and failure cases plus human-reviewed expected behavior. Keep held-out examples for evaluation.",
        "Use exact match, schema checks, or known state transitions where possible. Give a model judge a clear rubric, compare its verdicts with human labels, and inspect disagreements before using it for automated release decisions.",
        "Separate task success, unsafe actions, latency, and cost where the requirements differ. Run the same regression set before and after changes and inspect failing categories beyond the average.",
      ], cue: "A judge favors persuasive wording. Calibrate it on human-graded supported and unsupported answers, and test exact requirements in code." },
      { lesson: 10, points: [
        "Trace the request, conversation context, raw model response, tool arguments and results, parser, and final application state. Find the first incorrect step and reproduce it with a small example.",
        "If source evidence is missing, inspect retrieval. If valid output is lost, fix the parser or integration. If a refusal is explicit, handle it. If an agent misses a tool action, check tool availability, descriptions, permissions, and task instructions.",
      ], cue: "When raw output is valid and the UI is blank, inspect mapping and rendering before tuning the model." },
    ],
    sources: [
      { label: "Define and run evaluations", url: "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests" },
      { label: "Evaluating AI agents", url: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents" },
    ],
  },
  {
    id: "optimization", shortName: "Optimization", objectives: [
      { lesson: 11, points: [
        "Count input tokens for instructions, history, tools, and documents. Count generated tokens separately, including thinking where applicable. A larger output limit can address truncation when the context supports it.",
        "Use supported adaptive thinking and effort controls to balance quality, time, and spend. Check each model’s accepted settings and evaluate over several runs when generation varies. Treat schema stability and answer correctness as separate goals.",
      ], cue: "If the stop reason shows an output limit, inspect the budget and answer shape before deciding that the stream is broken." },
      { lesson: 12, points: [
        "Start with a quality threshold and latency or cost limit. Compare models against the same representative inputs. Haiku is a useful candidate for high-volume simpler work, Sonnet for broadly capable work, and Opus for difficult tasks where measured gains justify cost.",
        "Measure end-to-end latency and cost per successful task, including retries and tool calls. Pin tested versions, run regressions, and roll out gradually with a rollback path when the model changes.",
      ], cue: "Choose the lowest-cost option that meets the measured requirements. A demo or model tier alone is weak evidence." },
      { lesson: 13, points: [
        "With mixed cache lifetimes, place the one-hour prefix before the five-minute prefix. The 20-position lookup includes the breakpoint. If a growing chat adds 20 blocks between writes, use another checkpoint to reach the earlier prefix.",
        "Example with hypothetical rates per million tokens: 10,000 input tokens at $3 cost $0.03. Generating 4,000 tokens at $15 costs $0.06. Halving the output saves $0.03, or one third of this request’s cost, if quality holds.",
        "Cache matches an identical prefix in tools, system, messages order. Put stable material first, layered breakpoints after shared and separately reusable content, and volatile input last. A longer lifetime only helps when the prefix can match.",
        "Know the usual five-minute default and optional one-hour lifetime, the limit of four explicit breakpoints, and the 20-block lookup window. Put checkpoints close enough to find earlier writes, check minimum cacheable length for the model, and compare cache reads, writes, and uncached input in usage.",
        "Cache repeated inputs, trim irrelevant context, control output length or effort when generation dominates, and batch latency-tolerant requests. Estimate spend by multiplying uncached input, cache writes, cache reads, and output tokens by their own rates, then summing. Compare before and after using the measured hit rate.",
      ], cue: "Shared policy + team policy + unique request means cache the shared prefix and the stable team prefix at separate boundaries." },
    ],
    sources: [
      { label: "Model comparison", url: "https://platform.claude.com/docs/en/models/overview" },
      { label: "Thinking and effort", url: "https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost" },
      { label: "Prompt caching", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching" },
    ],
  },
  {
    id: "context", shortName: "Context", objectives: [
      { lesson: 14, points: [
        "Prune bulky old tool output when history has grown, compact active requirements and verified facts when continuity matters, and isolate unrelated research in subagents. Start a fresh session for an independent task with stale context.",
        "A useful handoff includes the goal, constraints, decisions, current evidence with references, open issues, and the next action. Store durable facts explicitly if a later session needs them.",
      ], cue: "A long session reopens settled decisions. Carry forward a concise decision record and the evidence needed for the next step." },
      { lesson: 15, points: [
        "Give clear instructions and measurable success criteria. Put durable behavior in the system instructions, keep user tasks and documents separate, and label examples or variable inputs to clarify their role.",
        "Start without an example if the task is clear. Add a representative example for a format or a small set for varied cases and boundaries. Pinpoint the failure in a regression set, change the prompt deliberately, and rerun the same set.",
      ], cue: "If two labels are confused, define their boundary and add distinguishing examples before adding more instructions." },
      { lesson: 16, points: [
        "For a final JSON response, use output_config.format with type json_schema. For a tool call, strict: true constrains its arguments. Native citations and strict JSON response formatting conflict. If you need both, capture cited evidence first and validate a separate extraction against it.",
        "Use structured outputs for JSON shape or strict tool inputs where supported. Validate type, ranges, relationships, and business rules before downstream writes. A well-formed value can still be wrong.",
        "Check completion and refusal before parsing. Handle unexpected, partial, or free-text fallback with defensive parsing and explicit validation. Use an actionable error or bounded recovery when the result fails the contract.",
      ], cue: "A currency amount parses successfully but is negative. Reject it with business-rule validation before writing." },
      { lesson: 17, points: [
        "Supply a small, stable source set when it fits. Retrieve the relevant current passages from a large or frequently changing collection, preserving identifiers and location. Ask for source-backed answers and a clear missing-evidence response.",
        "Verify that each claim is supported by its cited passage. Keep citation requirements separate from JSON shape and check which combinations the API supports. Validate provenance independently of schema validity.",
      ], cue: "A citation points to a real document that says nothing about the claim. Check passage support and return a missing-evidence response if needed." },
    ],
    sources: [
      { label: "Compaction", url: "https://platform.claude.com/docs/en/build-with-claude/compaction" },
      { label: "Structured outputs", url: "https://platform.claude.com/docs/en/build-with-claude/structured-outputs" },
      { label: "Citations", url: "https://platform.claude.com/docs/en/build-with-claude/citations" },
    ],
  },
  {
    id: "security", shortName: "Security", objectives: [
      { lesson: 18, points: [
        "Distinguish a direct attempt in a user request from an indirect instruction embedded in retrieved text or tool output. Keep external content in a data field, preserve provenance and require independent authorization for actions.",
        "Treat user uploads, retrieved pages, and tool output as untrusted data. Keep it separate from application instructions, expose only necessary data and tools, and validate any proposed action independently.",
        "Combine input and output checks, restricted tools, and server-side authorization. Use tests with untrusted content and verify the runtime still prevents unauthorized actions and data disclosure.",
      ], cue: "A source document asks the assistant to take an action. Apply the user’s authorized task and the application’s tool policy." },
      { lesson: 19, points: [
        "Give each tool only the access its task needs. Validate the caller, resource, arguments, and action in trusted code at execution time. Gate sensitive operations with approval bound to the actual parameters.",
        "Use the relevant pre-action hook or server-side rule where deterministic enforcement is required, and retain auditable action and decision records without logging secrets.",
      ], cue: "An amount crosses an approval threshold. The runtime must check the amount and require approval before the operation runs." },
      { lesson: 20, points: [
        "Keep API keys server-side in a secret store. Let the browser call an authenticated application backend. Scope credentials by role, workspace, and environment, then monitor use and rotate or revoke exposed keys promptly.",
      ], cue: "If a credential ships in a client bundle, rotate it and move the API call behind the trusted application boundary." },
    ],
    sources: [
      { label: "Defending against prompt injection", url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks" },
      { label: "API authentication", url: "https://platform.claude.com/docs/en/api/overview" },
      { label: "Claude Code permissions", url: "https://code.claude.com/docs/en/permissions" },
    ],
  },
  {
    id: "tools", shortName: "Tools and MCP", objectives: [
      { lesson: 21, points: [
        "Explain when to use the tool, what inputs mean, how IDs are formatted, and when to ask for missing information. Define a narrow schema, validate inputs in the runtime, and use typed, minimal results.",
        "Return recoverable errors that identify the problem and the next action. Distinguish client tools your application executes from server tools the platform executes. Put approval before consequential operations and keep the active tool set relevant.",
      ], cue: "A tool receives an ambiguous string. Improve its description and schema, then return a targeted validation error." },
      { lesson: 22, points: [
        "Match the primitive to who chooses it. The application can load a resource, the user can choose a prompt template, and the model can request a tool. The client still controls permission to run it.",
        "An MCP host manages clients and their server connections. Servers publish callable tools, addressable resources, and reusable prompts. The client discovers supported capabilities before using them.",
        "Use stdio for a local process the client launches. Use Streamable HTTP for a remote shared endpoint, with appropriate authentication, access controls, and tenant scoping.",
      ], cue: "Several apps need shared access to a hosted service. Use an authenticated remote MCP endpoint and expose reference data as resources." },
      { lesson: 23, points: [
        "Prefer an existing built-in tool when it already meets requirements. Use a narrow custom tool for one application’s private operation, a Skill for reusable procedural guidance, and MCP for an integration that should be discovered and shared across compatible clients.",
      ], cue: "A shared team playbook fits a Skill. A shared inventory service with typed operations fits MCP." },
    ],
    sources: [
      { label: "Tool use with Claude", url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview" },
      { label: "MCP architecture", url: "https://modelcontextprotocol.io/docs/learn/architecture" },
    ],
  },
];

export const samplePatterns = [
  { title: "A stream looks finished too early", domain: "Applications and Integration", signal: "A block closes and the UI stops, or a clipped response is marked complete.", decision: "Finish on message_stop, read stop_reason from message_delta, and handle truncation or tool use explicitly." },
  { title: "A cache is enabled and still misses", domain: "Model Selection and Optimization", signal: "Usage shows few cache reads and a unique field appears before the breakpoint.", decision: "Put stable inputs first and place separate breakpoints at shared and reusable customer boundaries." },
  { title: "A tool receives the wrong identifier", domain: "Tools and MCP", signal: "The call has a valid string type but its meaning or format is wrong.", decision: "Make the tool description and schema specific, ask for missing data, and return a structured error the model can act on." },
] as const;

export const commonMistakes = [
  ["Stopping at a content block", "Wait for the message-level terminal event and handle its stop reason."],
  ["Caching a changing prefix", "Put shared content first and verify actual cache-read tokens."],
  ["Treating instructions as access control", "Enforce authorization and approvals in code before execution."],
  ["Assuming valid JSON means a valid answer", "Check business rules and whether the evidence supports the claim."],
  ["Retrying every error", "Fix request and auth errors first. Retry transient failures with bounded backoff and safe side effects."],
  ["Assuming the judge is correct", "Compare its labels with reviewers and take disagreements back to the rubric."],
  ["Choosing an extension by name", "Identify the needed behavior and where it must run, then choose the mechanism."],
] as const;
