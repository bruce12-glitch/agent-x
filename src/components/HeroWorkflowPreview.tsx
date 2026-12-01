import { useEffect, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { HERO_WORKFLOW_SCENARIOS } from "../data/siteContent";
import { advanceWorkflowStep, computeTraceStats } from "../utils/workflowEngine";

export function HeroWorkflowPreview() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(
    HERO_WORKFLOW_SCENARIOS[0].steps.length - 1,
  );
  const [isPlaying, setIsPlaying] = useState(false);

  const scenario = HERO_WORKFLOW_SCENARIOS[scenarioIndex];
  const activeStep = scenario.steps[activeStepIndex] ?? scenario.steps[0];
  const stats = computeTraceStats(scenario.steps, activeStepIndex, scenario.stepCap);
  const isComplete = activeStepIndex >= scenario.steps.length - 1;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      const { nextIndex, completed } = advanceWorkflowStep(
        activeStepIndex,
        scenario.steps.length,
      );
      setActiveStepIndex(nextIndex);
      if (completed) {
        setIsPlaying(false);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeStepIndex, scenario.steps.length]);

  function handleSelectScenario(index: number) {
    setIsPlaying(false);
    setScenarioIndex(index);
    setActiveStepIndex(HERO_WORKFLOW_SCENARIOS[index].steps.length - 1);
  }

  function handleRunTrace() {
    setActiveStepIndex(0);
    setIsPlaying(true);
  }

  return (
    <aside
      className="hero-preview"
      aria-label="Live interactive workflow preview"
      data-testid="hero-workflow-preview"
    >
      <div className="hero-preview__bar">
        <div
          className="hero-preview__tabs"
          role="tablist"
          aria-label="Workflow examples"
        >
          {HERO_WORKFLOW_SCENARIOS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={scenarioIndex === index}
              className={`hero-preview__tab ${scenarioIndex === index ? "is-active" : ""}`}
              onClick={() => handleSelectScenario(index)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="hero-preview__ctrl"
          onClick={handleRunTrace}
          aria-label={`Run ${scenario.label} trace`}
        >
          {isPlaying ? (
            <RotateCcw size={12} aria-hidden="true" />
          ) : (
            <Play size={12} aria-hidden="true" />
          )}
          <span>{isPlaying ? "Replay" : "Run"}</span>
        </button>
      </div>

      <div className="hero-preview__block">
        <div className="hero-preview__row-head">
          <span className="hero-preview__label">Prompt</span>
          <span className="mono tabular-nums hero-preview__stat">
            {stats.completedSteps}/{stats.stepCap} steps · {stats.totalElapsedMs} ms
          </span>
        </div>
        <p className="hero-preview__prompt">{scenario.prompt}</p>
      </div>

      <div className="hero-preview__steps" aria-label="Execution steps">
        {scenario.steps.map((step, idx) => {
          const isCurrent = idx === activeStepIndex;
          const reached = idx <= activeStepIndex;
          return (
            <button
              key={step.id}
              type="button"
              className={`hero-preview__step-btn ${isCurrent ? "is-current" : ""} ${reached ? "is-reached" : ""}`}
              onClick={() => {
                setIsPlaying(false);
                setActiveStepIndex(idx);
              }}
              aria-pressed={isCurrent}
            >
              <span className="hero-preview__step-name">{step.stage}</span>
              <span className="mono tabular-nums hero-preview__step-ms">
                {step.durationMs} ms
              </span>
            </button>
          );
        })}
      </div>

      <div className="hero-preview__trace" aria-live="polite">
        <div className="hero-preview__row-head">
          <span className="mono">{activeStep.actor}</span>
          <span className="mono">{activeStep.statusLabel}</span>
        </div>
        <code className="hero-preview__code">{activeStep.toolCall}</code>
        <p className="hero-preview__check">{activeStep.verification}</p>
      </div>

      <div
        className={`hero-preview__output ${isComplete ? "is-ready" : "is-pending"}`}
        data-testid="hero-preview-output"
      >
        <span className="hero-preview__label">
          {isComplete ? "Verified output" : "Running step"}
        </span>
        <p className="hero-preview__output-text">
          {isComplete
            ? scenario.finalOutput
            : `Running ${activeStep.stage} before emitting output...`}
        </p>
        {isComplete && (
          <div className="hero-preview__citations mono">
            {scenario.citations.join(" · ")}
          </div>
        )}
      </div>
    </aside>
  );
}
