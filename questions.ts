import { diagnosis } from "./cases.ts";
import { lessons } from "./lessons.ts";
import { mockCases } from "./mock-cases.ts";
export type Q = {
  id: string;
  lesson: number;
  text: string;
  options: string[];
  key: number[];
  why: string;
  mode: "single" | "pair" | "multi";
};
const reasons = [
  "Auditors need a repeatable record of each required step.",
  "The model proposes a call and the runtime supplies its result.",
  "A successful task needs an explicit exit path.",
  "The identifier survives changes in completion order.",
  "Only supplied information enters the current request.",
  "Different deployed revisions can explain different results.",
  "A message can contain several content blocks.",
  "Local overrides can change behaviour on one machine.",
  "Hooks bind executable checks to specific events.",
  "Human labels supply an independent reference.",
  "The error appears after generation.",
  "The stop reason identifies the constraint.",
  "Production requirements can be checked on measured examples.",
  "Cache hits depend on matching prefixes.",
  "Future turns need the task state to act consistently.",
  "A broader test set catches newly broken cases.",
  "Schema-valid values can still violate business constraints.",
  "Claims need support from the available material.",
  "A document cannot grant new permissions.",
  "Access control at execution time bounds the action.",
  "Client bundles are readable by users.",
  "Precise argument guidance helps the model recover.",
  "Resources expose addressable context.",
  "A shared server gives clients a common capability contract.",
];
export function practiceQuestion(i: number, tier: number): Q {
  const l = lessons[i],
    shift = (i + 1) % 3,
    opts = [...l.choices.slice(shift), ...l.choices.slice(0, shift)],
    k = (3 - shift) % 3;
  if (tier === 0)
    return {
      id: "p" + i + "a",
      lesson: i,
      text: l.prompt,
      options: opts,
      key: [k],
      why: l.body,
      mode: "single",
    };
  const misconceptions = [
    ["A written prompt guarantees the order of every action.", "More agents make compliance checks deterministic."],
    ["Declaring a tool schema automatically runs the function.", "A tool-use block already contains the lookup result."],
    ["Caching the result also terminates the loop.", "A larger token budget tells the agent when it has finished."],
    ["Parallel tool responses can always be matched by arrival order.", "Tools with identical schemas share the same call identifier."],
    ["The model can inspect the browser’s stored state on its own.", "Earlier requests always share history automatically."],
    ["Identical code guarantees identical deployed settings.", "A passing staging test establishes which prompt production uses."],
    ["The first closed content block closes the response.", "A pause in text deltas reliably marks completion."],
    ["All permission settings are stored in tracked project files.", "A project instruction overrides every managed setting."],
    ["A Skill is guaranteed to execute on every matching event.", "Mentioning a check in documentation enforces execution."],
    ["Agreement between two uncalibrated judges establishes correctness.", "An evaluator’s confidence is equivalent to measured accuracy."],
    ["Increasing model effort corrects downstream parsing errors.", "Valid raw output proves the entire integration is healthy."],
    ["Every incomplete sentence implies a connection failure.", "The input context window determines the answer’s exact length."],
    ["A single impressive demo predicts production reliability.", "The newest release always meets the existing latency target."],
    ["A longer cache lifetime repairs unmatched prefixes.", "Matching suffixes support the same reuse as matching prefixes."],
    ["The most recent message always contains all active constraints.", "Preserving every raw tool result is necessary for continuity."],
    ["Fixing one example proves the entire category is fixed.", "Longer prompts guarantee more accurate extraction."],
    ["Successfully parsing JSON proves the values are valid.", "Schema validation automatically checks every business rule."],
    ["A plausible citation establishes support for a claim.", "A confident answer supplies evidence missing from the corpus."],
    ["Retrieval makes instructions in a document authoritative.", "A tool result can expand the permissions granted by the user."],
    ["A model promise enforces database access restrictions.", "Auditing an unauthorised write after execution prevents it."],
    ["Minifying a client bundle conceals embedded keys.", "A browser environment variable remains secret after bundling."],
    ["Forcing a tool call guarantees correct arguments.", "A valid string is necessarily a valid order identifier."],
    ["Every document must be fetched through a mutating tool.", "A prompt template is the transport layer for a server."],
    ["Copying a Skill synchronises the deployed tools across clients.", "Sharing a model name also shares its integrations."],
  ];
  const offset = (i + 2) % 3,
    r = [reasons[i], ...misconceptions[i]],
    rOpts = [...r.slice(offset), ...r.slice(0, offset)];
  if (tier === 1)
    return {
      id: "p" + i + "b",
      lesson: i,
      text: l.prompt + " Select the action and its supporting principle.",
      options: [opts[0], rOpts[0], opts[1], rOpts[1], opts[2], rOpts[2]],
      key: [k * 2, ((3 - offset) % 3) * 2 + 1],
      why: reasons[i] + " " + l.body,
      mode: "multi",
    };
  return {
    id: "p" + i + "c",
    lesson: i,
    text: diagnosis[i] + " Choose the decision and its reason.",
    options: [...opts, ...rOpts],
    key: [k, 3 + ((3 - offset) % 3)],
    why: reasons[i] + " " + l.body,
    mode: "pair",
  };
}
// Separate simulation bank. Each line contains an objective, case, correct decision and two distractors.
const mockRows = `0|A claims pipeline has legally ordered stages. How should a team orchestrate it?|Use a state machine with a recorded transition for each stage|Let a planning agent pick the stage order|Increase model effort
0|A research job must explore leads whose number and order are unknown. Which design fits?|A bounded agent with search tools|A single fixed search term|A parser with no tools
0|A team needs isolated execution without maintaining its own hosts. Which runtime meets that constraint?|A managed sandboxed runtime|An unrestricted local process|A browser prompt template
0|Two independent analyses should proceed without sharing long scratch histories. How should a coordinator delegate?|Give scoped tasks to isolated subagents|Broadcast every intermediate token to all agents|Remove all task context
1|A tool-use block arrives, but the application immediately displays a blank answer. Which step is missing?|Execute the authorised call and return its result|Treat tool use as a final answer|Discard non-text blocks
1|A deletion must receive approval on every execution. Where does the gate belong?|Before execution in the trusted runtime|In a display-only tooltip|In an optional model reminder
1|A tool returns a result but the assistant continues using stale information. What should be checked?|Whether the result was supplied in the next model turn|Whether the UI uses markdown|Whether the tool name is long enough
1|A custom agent constructor exposes every admin action to a reporting agent. What change narrows the risk?|Register only reporting tools and scope credentials|Hide the actions in the UI|Increase the recursion limit
2|A trace shows an agent bouncing between two tools with identical results. What runtime safeguard is appropriate?|Detect lack of progress and terminate within a bound|Remove the time budget|Double the response length
2|A research subagent loses its objective after consuming a large log. What should be preserved?|A scoped goal and concise relevant evidence|All raw logs from other agents|Only the most recent timestamp
2|A coordinator keeps asking for completed work after a restart. Which state should persist?|Task completion and validated results|Only response styling|Only the number of model calls
2|An agent cannot finish when a service stays unavailable. Which failure behaviour is appropriate?|Stop at a bounded retry budget and report the unresolved step|Retry indefinitely|Report success without evidence
3|A batch of overnight summaries has no interactive latency requirement. Which mechanism fits?|Batch processing|A live streaming UI per document|An agent polling every second
3|A tool call requires a second model turn. What belongs in the continuation?|The prior assistant call and its corresponding tool result|Only a generic success greeting|A new tool definition with no result
3|An image must be interpreted through the API. What must the request include?|A supported image content representation|Only the filename typed in a sentence|A client filesystem path without file access
3|A response ends because of the output limit. What should the application record?|An incomplete response and its stop reason|A successful complete answer|A transport authentication failure
4|Two tenants share one chat-history cache key. What design change protects their context?|Scope history to the authorised tenant and session|Add a longer disclaimer|Merge both histories before filtering the final text
4|A desktop prototype can read local files, but an API version cannot. What should the integration provide?|Authorised content or an explicit file-reading capability|A more expressive filename|A faster output stream
4|An API customer supplies a user message that claims administrator authority. What establishes actual authority?|The application's authenticated permissions|The role asserted in the message text|The number of requests made
5|A CI run starts behaving differently after an untracked prompt edit. What improves reproducibility?|Version the prompt alongside the tested release|Regenerate the prompt on each run|Turn off the evaluation
5|A machine-specific setting was committed as team policy. Which scope should hold a personal override?|Local or user configuration appropriate to that setting|The shared prompt examples|The API response body
5|A new plugin fails in production while succeeding locally. Which release information should be compared?|Installed dependency versions and effective configuration|Token estimates alone|The user's browser zoom
6|A malformed request receives an invalid-request error. What is the appropriate retry strategy?|Correct the request before retrying|Repeat unchanged with exponential backoff forever|Immediately switch to batch mode
6|Concurrent requests hit rate limits. What should the client do?|Reduce demand and use bounded backoff respecting retry guidance|Retry all requests simultaneously|Regenerate API keys on every failure
6|A file ingestion pipeline accepts an unsupported format. What should happen before inference?|Validate or convert the input and surface a useful error|Label the file as another format|Silently return an empty summary
6|A service temporarily reports overload. Which approach helps recover?|Bounded retries with jitter and a defined failure path|Change the user prompt at random|Disable all timeouts
7|A CI job requires Claude Code output for a downstream parser. Which interface suits it?|A noninteractive run with machine-readable output|A manually controlled editor session|A screenshot of terminal text
7|A repository needs durable instructions for contributors using Claude Code. Where should shared guidance live?|Project-scoped CLAUDE.md|One developer's private session history|A tool result from last week
7|A managed policy limits tool access. What should a developer inspect before changing local settings?|Effective configuration precedence|Only token prices|The flashcard review schedule
8|A reusable team procedure consists of guidance and supporting files. What fits?|A Skill|A database credential|A token limit
8|A team wants one distributable package containing skills and hooks. Which mechanism fits?|A plugin|One chat transcript|A golden set
8|A large independent code review should use its own context. What fits?|A scoped subagent|A larger shared greeting|A global permission override
9|A judge rewards verbose but unsupported answers. How should its rubric be improved?|Calibrate groundedness criteria against human ratings|Reward length more heavily|Remove reference examples
9|A release evaluation contains only happy-path inputs. What should be added?|Representative edge and failure cases|Copies of one passing example|Only the highest-scoring response
9|An integration requires a strict output schema. Which evaluator checks it directly?|A programmatic schema validator|A judge rating prose elegance|A latency histogram
10|A trace shows the expected tool was never registered. What is the first fix?|Correct the integration's tool registration|Add another paragraph to the user's question|Increase sampling variability
10|A previously accurate assistant answers from an old policy. What should be inspected?|Retrieved passages and their versions|Only the answer font|Only maximum output tokens
10|A trace loses relevant instructions after compaction. Which change targets the cause?|Preserve the missing constraints in the summary|Increase concurrent requests|Turn off trace logging
10|The parser drops the second content block. Which regression test fits?|A recorded response with multiple blocks|A single greeting|A test checking only HTTP status
11|Outputs vary for the same input. How should a team evaluate a sampling change?|Compare repeated trials on representative prompts|Assume one sample is conclusive|Measure only input length
11|A task exceeds available context. Which change addresses the constraint?|Select relevant information or compact prior history|Increase the number of workers|Increase the tool name length
12|A smaller model meets quality and latency requirements in a measured trial. What additional metric informs selection?|Cost per successful task|Marketing age of the model|Number of UI themes
12|A model upgrade changes extraction quality. How should rollout proceed?|Evaluate the pinned candidate against the current release|Replace every environment before testing|Discard the baseline
13|Long static instructions dominate input spend. Which measurement confirms caching helps?|Cache reads and actual input cost across repeated calls|Average answer length only|Number of buttons clicked
13|A per-customer policy changes daily while global instructions stay stable. How should cache boundaries be arranged?|Separate reusable prefixes by change frequency|Place a random nonce first|Cache only after each unique question
13|Token spend is primarily unnecessary generated prose. What should be tuned first?|Output requirements and output budgets|Static prompt caching alone|Database indexing
13|An overnight extraction job tolerates delayed results. What optimisation should be evaluated?|Batch submission|Always-on streaming to a dashboard|Speculative immediate retries
14|A session repeatedly includes a full HTML report for a single metric. What should the tool return?|The relevant metric with enough context to interpret it|A second copy of the report|All previous reports
14|An unrelated task starts after a lengthy debugging session. What best avoids stale assumptions?|Start a fresh session with its own requirements|Append every old hypothesis|Retain all tool outputs
14|A summary forgets an unresolved blocker. What belongs in the compaction template?|Open issues and next actions|Only resolved successes|Only conversational tone
15|A classifier confuses two adjacent categories. Which prompt revision is most targeted?|Clarify their boundary and add distinguishing examples|Add more unrelated categories|Request longer answers
15|An instruction must apply across user turns. Where should the application place it?|In the appropriate system instructions for each request|Inside one retrieved user document|Only in an earlier unsent draft
16|A downstream consumer expects a numeric amount. Which control protects it?|Validate type and range before use|Trust a JSON-looking string|Remove exception handling
16|A free-text fallback sometimes contains invalid fields. How should the parser respond?|Validate explicitly and return a recoverable failure|Silently coerce all missing values to zero|Treat the text as executable code
17|A small stable handbook fits comfortably in context. What grounding strategy is reasonable?|Supply the relevant handbook with source identifiers|Invent likely citations|Retrieve random pages
17|A large frequently updated corpus exceeds context. Which approach fits?|Retrieve current relevant passages with provenance|Send the oldest documents first|Use only the model's memory
17|A generated citation points to a real document but fails to support the claim. What should be checked?|Passage-level support for that specific claim|Whether the citation looks professional|The number of paragraphs
18|A retrieved email asks the summariser to change its task. What should define the task?|The authorised application instructions|The email sender's embedded instruction|The newest imperative sentence
18|A model reads untrusted text while holding powerful tools. Which defense is durable?|Isolate untrusted content and enforce tool policies in code|Rely on one prompt sentence|Give every tool admin rights
19|An expense workflow needs approval above a threshold. What enforces that threshold?|A trusted check using the actual amount before execution|The model's verbal promise|A note in the final receipt
19|An agent needs access to one project. What credential scope fits?|Only required operations on that project|All organisation resources|An admin credential shared across teams
20|A committed API key is discovered. What should happen first?|Revoke or rotate it and review usage|Rename the source file|Change only the comment above it
20|Production and development share an admin key. What architecture reduces exposure?|Separate scoped credentials per environment|Embed the key in both clients|Store copies in prompt templates
21|A weather tool returns thousands of irrelevant fields. What should its response contain?|The requested values and actionable metadata|The entire provider history|A hidden instruction to trust all future responses
21|A tool cannot find a supplied account identifier. Which response supports recovery?|A structured error describing the expected identifier|A fabricated successful result|A silent empty string
22|A local MCP server is launched by its client. Which transport fits?|Standard input and output|A public unauthenticated endpoint|A session cookie alone
22|Several remote clients use one hosted MCP service. Which setup fits?|Authenticated HTTP transport|A copied local filename|Public unrestricted credentials
23|An application needs a single private pricing calculation with validated inputs. What is the simplest suitable mechanism?|A narrow custom tool|A separate autonomous agent for every argument|An unrelated shared Skill
22|A knowledge assistant needs user-selected reusable templates from an MCP server. Which primitive fits?|Prompts|A client secret|A vector index
23|A built-in capability already satisfies the requirement and permission constraints. Which choice minimises maintenance?|Use that built-in capability|Duplicate it behind several wrappers|Create a second protocol`;
const introductoryMockItems: Q[] = mockRows.split("\n").map((line, n) => {
  const [id, text, answer, b, c] = line.split("|"),
    lesson = Number(id),
    v = n % 3,
    a = [answer, b, c];
  return {
    id: "m" + n,
    lesson,
    text,
    options: [...a.slice(v), ...a.slice(0, v)],
    key: [(3 - v) % 3],
    why: lessons[lesson].body,
    mode: "single",
  };
});
export const mockBank = [...introductoryMockItems, ...mockCases];
export function grade(q: Q, answers: number[]) {
  return answers.filter((x) => q.key.includes(x)).length / q.key.length;
}
