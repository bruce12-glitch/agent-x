import { useEffect, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { SELECTED_WORK_SYSTEMS } from "../data/siteContent";

type DetailMode = "walkthrough" | "architecture";

export function SelectedWorkSection() {
  const [selectedSlug, setSelectedSlug] = useState(SELECTED_WORK_SYSTEMS[0].slug);
  const [detailMode, setDetailMode] = useState<DetailMode>("walkthrough");
  const [selectedNodeId, setSelectedNodeId] = useState(
    SELECTED_WORK_SYSTEMS[0].nodes[0].id,
  );
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const system =
    SELECTED_WORK_SYSTEMS.find((s) => s.slug === selectedSlug) ??
    SELECTED_WORK_SYSTEMS[0];
  const selectedNode =
    system.nodes.find((n) => n.id === selectedNodeId) ?? system.nodes[0];
  const activeFrame = system.walkthrough[frameIndex] ?? system.walkthrough[0];

  useEffect(() => {
    if (!isPlaying || detailMode !== "walkthrough") return;
    const timer = window.setTimeout(() => {
      if (frameIndex >= system.walkthrough.length - 1) {
        setIsPlaying(false);
      } else {
        setFrameIndex((prev) => prev + 1);
      }
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [isPlaying, detailMode, frameIndex, system.walkthrough.length]);

  function handleSelectSystem(slug: string) {
    const next = SELECTED_WORK_SYSTEMS.find((s) => s.slug === slug);
    if (!next) return;
    setSelectedSlug(next.slug);
    setSelectedNodeId(next.nodes[0].id);
    setFrameIndex(0);
    setIsPlaying(false);
  }

  function togglePlayback() {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (frameIndex >= system.walkthrough.length - 1) {
      setFrameIndex(0);
    }
    setIsPlaying(true);
  }

  return (
    <section
      id="work"
      className="section shell"
      aria-labelledby="selected-work-heading"
    >
      <div className="section-head">
        <h2 id="selected-work-heading">Selected work</h2>
        <p className="section-head__lead">
          Three real systems we build and deploy—inspect the live trace, the architecture,
          or the code directly on GitHub.
        </p>
      </div>

      <div className="work-showcase">
        {/* Left column: clean index of all 3 systems */}
        <div className="work-index" role="tablist" aria-label="Selected systems">
          {SELECTED_WORK_SYSTEMS.map((item) => {
            const active = item.slug === system.slug;
            return (
              <div
                key={item.slug}
                className={`work-index__item ${active ? "is-active" : ""}`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className="work-index__btn"
                  onClick={() => handleSelectSystem(item.slug)}
                >
                  <span className="work-index__num mono">{item.index}</span>
                  <div className="work-index__copy">
                    <h3>{item.title}</h3>
                    <p>{item.shortDesc}</p>
                    <span className="work-index__tags mono">
                      {item.stackTags.join(" · ")}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Right column: focused proof stage for selected system */}
        <article
          className="work-stage"
          aria-labelledby="active-work-title"
          data-testid="active-work-stage"
        >
          <div className="work-stage__top">
            <div>
              <h3 id="active-work-title">{system.title}</h3>
              <p className="work-stage__summary">{system.summary}</p>
            </div>
            <a
              href={system.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link work-stage__repo"
            >
              <span>GitHub</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>

          <div className="work-stage__bar">
            <div className="work-mode-tabs" role="tablist" aria-label="System view mode">
              <button
                type="button"
                role="tab"
                aria-selected={detailMode === "walkthrough"}
                className={`work-mode-tab ${detailMode === "walkthrough" ? "is-active" : ""}`}
                onClick={() => setDetailMode("walkthrough")}
              >
                Example run
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailMode === "architecture"}
                className={`work-mode-tab ${detailMode === "architecture" ? "is-active" : ""}`}
                onClick={() => {
                  setIsPlaying(false);
                  setDetailMode("architecture");
                }}
              >
                Architecture
              </button>
            </div>

            {detailMode === "walkthrough" && (
              <button
                type="button"
                className="work-demo__play"
                onClick={togglePlayback}
                aria-label={isPlaying ? "Pause walkthrough" : "Play walkthrough"}
              >
                {isPlaying ? (
                  <Pause size={12} aria-hidden="true" />
                ) : (
                  <Play size={12} aria-hidden="true" />
                )}
                <span>{isPlaying ? "Pause" : "Play run"}</span>
              </button>
            )}
          </div>

          {detailMode === "walkthrough" ? (
            <div className="work-panel" aria-live="polite">
              <div className="work-steps-nav" role="tablist" aria-label="Run steps">
                {system.walkthrough.map((frame, idx) => (
                  <button
                    key={frame.timecode}
                    type="button"
                    role="tab"
                    aria-selected={frameIndex === idx}
                    className={`work-step-tab ${frameIndex === idx ? "is-active" : ""}`}
                    onClick={() => {
                      setIsPlaying(false);
                      setFrameIndex(idx);
                    }}
                  >
                    <span className="mono">{frame.timecode}</span>
                    <span>{frame.stepTitle}</span>
                  </button>
                ))}
              </div>

              <div className="work-trace-rows">
                <div className="work-trace-row">
                  <span className="work-trace-row__key mono">Input</span>
                  <p>{activeFrame.inputExcerpt}</p>
                </div>
                <div className="work-trace-row">
                  <span className="work-trace-row__key mono">Tool call</span>
                  <code className="work-trace-row__code">{activeFrame.toolTrace}</code>
                </div>
                <div className="work-trace-row">
                  <span className="work-trace-row__key mono">Output</span>
                  <p className="work-trace-row__strong">{activeFrame.outputExcerpt}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="work-panel" aria-live="polite">
              <div
                className="arch-strip"
                role="list"
                aria-label={`${system.title} pipeline stages`}
              >
                {system.nodes.map((node, idx) => {
                  const active = node.id === selectedNode.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      role="listitem"
                      className={`arch-step ${active ? "is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setSelectedNodeId(node.id)}
                    >
                      <span className="mono arch-step__num">0{idx + 1}</span>
                      <span className="arch-step__title">{node.label}</span>
                      <span className="mono arch-step__tech">{node.tech}</span>
                    </button>
                  );
                })}
              </div>

              <div className="arch-detail">
                <div className="arch-detail__col">
                  <span className="arch-detail__label mono">What it does</span>
                  <p>{selectedNode.contract}</p>
                </div>
                <div className="arch-detail__col">
                  <span className="arch-detail__label mono">If it fails</span>
                  <p>{selectedNode.fallback}</p>
                </div>
              </div>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
