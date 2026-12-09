// Short annotations for the highlighted stage of each lesson diagram.
export const annotations = [
  [
    "Confirm the applicant’s identity and record the result.",
    "Continue only after identity verification succeeds.",
    "Run the final required check and retain its audit record.",
  ],
  [
    "Claude requests an order lookup with the order identifier.",
    "The application authorises and executes the lookup.",
    "The application returns the tool result to Claude.",
    "Claude answers the shopper and the harness exits.",
  ],
  [
    "Record the tool name and arguments.",
    "Compare the returned status with the task’s success condition.",
    "Return the confirmed status or stop at the retry limit.",
  ],
  [
    "Send the user question and the available tool definitions.",
    "Read the tool name, arguments and call identifier.",
    "Return the lookup result with its matching identifier.",
    "Use the returned evidence to answer the user.",
  ],
  [
    "The browser retains an order number in its own session.",
    "Check the user’s access before selecting order details.",
    "Include only the authorised context needed for this turn.",
  ],
  [
    "Record the model identifier, prompt revision and settings.",
    "Run the release candidate against the baseline cases.",
    "Deploy the revisions that passed together.",
  ],
  [
    "A content block has finished. More blocks may follow.",
    "Inspect message_delta for the reason generation stopped.",
    "Treat message_stop as completion of the stream.",
  ],
  [
    "Reproduce the issue on the same CLI, IDE or other surface.",
    "Compare user, project, local and managed settings.",
    "Identify which active rule produced the permission prompt.",
  ],
  [
    "An eligible file edit triggers the configured lifecycle event.",
    "The hook executes the team’s check with scoped permissions.",
    "Capture the formatter’s result so a failure is visible.",
  ],
  [
    "Have reviewers label realistic examples using the same rubric.",
    "Score those examples using the candidate evaluator.",
    "Investigate disagreements before trusting automated scores.",
  ],
  [
    "Inspect the actual input and configuration.",
    "Check whether the model supplied the expected fields.",
    "Check conversion errors, field names and discarded blocks.",
    "Trace the parsed value into the rendered component.",
  ],
  [
    "Record input, output and thinking usage where available.",
    "Distinguish a token limit from tool use or normal completion.",
    "Adjust the output budget or reduce required output.",
  ],
  [
    "Define acceptable task quality, response time and cost.",
    "Measure each candidate on the same representative examples.",
    "Choose a model meeting all binding requirements.",
    "Repeat the evaluation after model or workload changes.",
  ],
  [
    "Keep shared instructions and tool definitions stable.",
    "Add the customer-specific document at its reuse boundary.",
    "Place the changing question after reusable content.",
  ],
  [
    "Extract the log lines, identifiers and facts needed next.",
    "Preserve open issues, constraints and decisions in a summary.",
    "Use that state to continue without reintroducing bulky logs.",
  ],
  [
    "Collect a repeatable example of the unwanted output.",
    "Clarify the requirement and show a relevant example.",
    "Test the fix plus neighbouring cases for regressions.",
  ],
  [
    "Ask for fields with defined types and required values.",
    "Reject malformed structures before using their fields.",
    "Enforce ranges, identifiers and relationships.",
    "Send only validated data to the downstream service.",
  ],
  [
    "Select up-to-date passages that address the exact question.",
    "Check whether the passages actually support the answer.",
    "Cite supporting evidence or explain what is missing.",
  ],
  [
    "Receive the ticket as untrusted content.",
    "Keep embedded requests separate from authorised instructions.",
    "Enforce task scope before permitting any action.",
  ],
  [
    "Grant the reporting service only the operations it needs.",
    "Check the actor, object and operation for each request.",
    "Apply required checks before the tool runs.",
  ],
  [
    "The client sends its authenticated request to your backend.",
    "The backend authorises use and retrieves its scoped secret.",
    "The server sends the API request and returns the permitted result.",
  ],
  [
    "State that order_id is an order identifier and give an example.",
    "Reject names or malformed identifiers with a specific error.",
    "Return only the order fields needed to answer the question.",
  ],
  [
    "The client discovers the server’s available capabilities.",
    "Use local standard I/O or an authenticated HTTP connection.",
    "The server checks access and handles the request.",
    "Return the requested tool result, resource or prompt.",
  ],
  [
    "Decide whether the task requires instructions, data or execution.",
    "Compare built-in capabilities, tools, Skills and MCP servers.",
    "Identify who maintains the integration and which clients consume it.",
  ],
];
