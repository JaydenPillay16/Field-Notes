import { guide } from "./lessons";
export const resources = [
  {
    title: "The exam blueprint",
    why: "Use the December 7 guide to check objectives, sample questions and exam format.",
    url: guide,
    domains: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    title: "Claude API overview",
    why: "Trace how an application sends messages, uses tools and handles API errors.",
    url: "https://platform.claude.com/docs/en/api/overview",
    domains: [1, 6],
  },
  {
    title: "Building with Claude",
    why: "Explore streaming, structured outputs, caching, and evaluation guidance.",
    url: "https://platform.claude.com/docs/en/build-with-claude/overview",
    domains: [1, 3, 4, 5],
  },
  {
    title: "Claude Code overview",
    why: "Connect repository instructions, permissions and extensions to a coding session.",
    url: "https://code.claude.com/docs/en/overview",
    domains: [2],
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
];
