import { useState } from "react";
import Terrain, { loopSteps, type LoopStep } from "./Terrain";

const decide = {
  trace: 'lookup_order({ order_id: "4821" })',
  explanation: "Claude proposes a tool call with an order ID. The application decides whether it can run.",
};

const ownOrder = [
  decide,
  {
    trace: '{ "status": "shipped" }',
    explanation: "The application confirms the order belongs to the customer, runs the lookup, and returns the status.",
  },
  {
    trace: "Your order has shipped.",
    explanation: "Claude reads the tool result and answers using the returned status.",
  },
];

const anotherOrder = [
  decide,
  {
    trace: '{ "error": "access_denied" }',
    explanation: "The application finds that the order belongs to someone else and returns an error without running the lookup.",
  },
  {
    trace: "Please provide an order from your account.",
    explanation: "Claude explains what is needed to continue. It neither guesses the status nor retries the denied lookup.",
  },
];

export default function AgentLoop() {
  const [step, setStep] = useState<LoopStep>("Decide");
  const [denied, setDenied] = useState(false);
  const result = (denied ? anotherOrder : ownOrder)[loopSteps.indexOf(step)];

  return (
    <section id="agent-loop" className="desk-loop" tabIndex={-1} aria-labelledby="desk-loop-title">
      <div className="desk-loop-copy">
        <h2 id="desk-loop-title">Follow the <em>agent loop.</em></h2>
        <p className="desk-loop-scenario">A customer asks Claude to check order 4821.</p>

        <fieldset className="loop-ownership">
          <legend>Who owns the order?</legend>
          <label>
            <input type="radio" name="loop-owner" checked={!denied} onChange={() => setDenied(false)} />
            This customer
          </label>
          <label>
            <input type="radio" name="loop-owner" checked={denied} onChange={() => setDenied(true)} />
            Another customer
          </label>
        </fieldset>

        <div className="desk-loop-controls" role="group" aria-label="Agent loop steps">
          {loopSteps.map((name) => (
            <button key={name} type="button" aria-pressed={name === step} onClick={() => setStep(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="desk-loop-note" aria-live="polite" aria-atomic="true">
          <div className="loop-result" key={step + String(denied)}>
            <code>{result.trace}</code>
            <p>{result.explanation}</p>
          </div>
        </div>
      </div>
      <div className="desk-loop-art">
        <Terrain step={step} denied={denied} />
      </div>
    </section>
  );
}
