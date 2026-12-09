type Resource = {
  title: string;
  why: string;
  url: string;
  domains: readonly number[];
  video?: true;
  feature?: {
    label: "Watch first" | "Quick review";
    channel: string;
    published: string;
    date: string;
    engagement: string;
  };
};

export const featuredVideos = [
  {
    title: "Claude Certified Developer Foundations (CCDV-F) Certification Course",
    why: "Start here for chapter-by-chapter instruction and hands-on demos across the exam topics.",
    url: "https://www.youtube.com/watch?v=C_1QKZAcJjk",
    domains: [],
    video: true,
    feature: {
      label: "Watch first",
      channel: "freeCodeCamp.org · Course by ExamPro",
      published: "21 Sep 2026",
      date: "2026-09-21",
      engagement: "443K views · 4,325 likes · 168 comments",
    },
  },
  {
    title: "Full Claude Certified Developer Exam Prep in 1 Hour",
    why: "Use this Hindi/Hinglish overview for a fast refresher with practice questions.",
    url: "https://www.youtube.com/watch?v=87z1JRePCAw",
    domains: [],
    video: true,
    feature: {
      label: "Quick review",
      channel: "SquareBrackets",
      published: "14 Sep 2026",
      date: "2026-09-14",
      engagement: "47K views · 328 likes · 19 comments",
    },
  },
] as const satisfies readonly Resource[];

export const resources: Resource[] = [
  ...featuredVideos,
  {
    title: "Building effective agents",
    why: "Compare fixed workflows with agents that choose their next action.",
    url: "https://www.anthropic.com/research/building-effective-agents",
    domains: [0],
  },
  {
    title: "Claude Agent SDK quickstart",
    why: "Follow an agent through setup, tool calls, and permission checks.",
    url: "https://code.claude.com/docs/en/agent-sdk/quickstart",
    domains: [0],
  },
  {
    title: "Claude API overview",
    why: "Map API requests, authentication, and SDKs before coding an integration.",
    url: "https://platform.claude.com/docs/en/api/overview",
    domains: [1, 6],
  },
  {
    title: "Streaming Messages",
    why: "Trace content blocks, tool arguments, and the events that finish a message.",
    url: "https://platform.claude.com/docs/en/build-with-claude/streaming",
    domains: [1],
  },
  {
    title: "Claude API errors",
    why: "Use error types and request IDs to decide when to retry or fix the request.",
    url: "https://platform.claude.com/docs/en/api/errors",
    domains: [1, 3],
  },
  {
    title: "Claude Code settings and precedence",
    why: "Work out which settings apply when project, user, and organisation files differ.",
    url: "https://code.claude.com/docs/en/settings",
    domains: [2],
  },
  {
    title: "Claude Code permissions",
    why: "Match allow, ask, and deny rules to the access a task requires.",
    url: "https://code.claude.com/docs/en/permissions",
    domains: [2, 6],
  },
  {
    title: "Build an evaluation",
    why: "Turn a quality goal into test cases and choose how to grade the results.",
    url: "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests",
    domains: [3],
  },
  {
    title: "Evaluating AI agents",
    why: "Use outcomes and traces to tell whether an agent completed a task reliably.",
    url: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
    domains: [3],
  },
  {
    title: "Claude model comparison",
    why: "Compare model capabilities and cost against the requirements of an application.",
    url: "https://platform.claude.com/docs/en/models/overview",
    domains: [4],
  },
  {
    title: "Prompt caching",
    why: "Place cache breakpoints and use the token counts to check for cache hits.",
    url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
    domains: [4],
  },
  {
    title: "Structured outputs",
    why: "Constrain a response with a schema and validate the values downstream.",
    url: "https://platform.claude.com/docs/en/build-with-claude/structured-outputs",
    domains: [5],
  },
  {
    title: "Citations and grounding",
    why: "Connect an answer to evidence in the documents supplied with the request.",
    url: "https://platform.claude.com/docs/en/build-with-claude/citations",
    domains: [5],
  },
  {
    title: "Defending against prompt injection",
    why: "Apply layered safeguards to applications that process untrusted documents or tool results.",
    url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks",
    domains: [6],
  },
  {
    title: "Tool use with Claude",
    why: "Choose where a tool runs and trace the messages that carry its call and result.",
    url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview",
    domains: [7],
  },
  {
    title: "MCP architecture",
    why: "Follow the client and server roles before practising tool, resource and prompt selection.",
    url: "https://modelcontextprotocol.io/docs/learn/architecture",
    domains: [7],
  },
  {
    title: "Building more effective AI agents",
    why: "Watch Anthropic explain workflows, agent loops, and scoped delegation.",
    url: "https://www.youtube.com/watch?v=uhJJgc-0iTQ",
    domains: [0],
    video: true,
  },
  {
    title: "Building with MCP and the Claude API",
    why: "See how a shared capability becomes available to an application.",
    url: "https://www.youtube.com/watch?v=aZLr962R6Ag",
    domains: [1, 7],
    video: true,
  },
  {
    title: "Hooks in Claude Code",
    why: "See how hooks automate checks at specific points in a coding session.",
    url: "https://www.youtube.com/watch?v=IkaPHiMDazM",
    domains: [2],
    video: true,
  },
];
