import React from "react";
export default function Primer() {
  return (
    <details className="primer">
      <summary>New to Claude development? Start here</summary>
      <p>
        A large language model generates a response from the input it receives.
        The prompt is the request you send. Context includes instructions, prior
        messages and any evidence you provide. A token is a unit the model reads
        or generates.
      </p>
      <dl>
        {[
          [
            "Claude models",
            "Haiku, Sonnet and Opus are model families. Compare them on your own task for quality, response time and cost.",
          ],
          [
            "Claude.ai",
            "The chat interface you can use directly. Features available in chat depend on its connected tools.",
          ],
          [
            "Messages API",
            "An interface for sending requests to Claude from application code. The app assembles the context for each call.",
          ],
          [
            "Claude Code",
            "A coding assistant that can inspect a project and use permitted tools to help change it.",
          ],
          [
            "Agent SDK",
            "A toolkit for building a tool-using agent. A harness is the surrounding code that manages its execution.",
          ],
          [
            "Managed Agents",
            "Managed infrastructure for agent sessions. Runtime choice depends on the isolation and operational control your app needs.",
          ],
          [
            "Model Context Protocol",
            "A standard way for applications to discover tools, read resources and use prompts from a server.",
          ],
        ].map(([term, meaning]) => (
          <React.Fragment key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </React.Fragment>
        ))}
      </dl>
      <p>
        <strong>Try this mental model.</strong> A shopper asks for an order
        status. Claude can interpret the question. The application supplies an
        authorised lookup capability. The database provides the fact that
        supports the answer.
      </p>
    </details>
  );
}
