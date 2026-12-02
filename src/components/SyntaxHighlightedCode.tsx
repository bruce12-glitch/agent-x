import { Fragment } from "react";

interface SyntaxHighlightedCodeProps {
  code: string;
  mode: "json" | "code";
  showLineNumbers?: boolean;
}

const KEYWORD_SET = new Set([
  "from",
  "import",
  "export",
  "const",
  "let",
  "return",
  "True",
  "False",
  "true",
  "false",
  "null",
  "curl",
  "npx",
  "deepinference",
]);

function renderJsonLine(line: string) {
  // Safe single-pass tokenizer for JSON lines: keys, strings, booleans, numbers
  const regex = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`t-${keyIdx++}`}>{line.slice(lastIndex, match.index)}</Fragment>,
      );
    }
    const [full, quoted, colon, boolVal, numVal] = match;
    if (quoted && colon) {
      nodes.push(
        <span key={`k-${keyIdx++}`} className="text-[#A8A29E]">
          {quoted}
        </span>,
      );
      nodes.push(<Fragment key={`c-${keyIdx++}`}>{colon}</Fragment>);
    } else if (quoted) {
      nodes.push(
        <span key={`s-${keyIdx++}`} className="text-[#F8C88E]">
          {quoted}
        </span>,
      );
    } else if (boolVal) {
      nodes.push(
        <span key={`b-${keyIdx++}`} className="font-medium text-[var(--heat-100)]">
          {boolVal}
        </span>,
      );
    } else if (numVal) {
      nodes.push(
        <span key={`n-${keyIdx++}`} className="text-[#FF8A54]">
          {numVal}
        </span>,
      );
    } else {
      nodes.push(<Fragment key={`f-${keyIdx++}`}>{full}</Fragment>);
    }
    lastIndex = match.index + full.length;
  }

  if (lastIndex < line.length) {
    nodes.push(<Fragment key={`e-${keyIdx++}`}>{line.slice(lastIndex)}</Fragment>);
  }
  return nodes;
}

function renderCodeLine(line: string) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
    return <span className="text-[#6B6B6B]">{line}</span>;
  }

  const regex = /(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b([A-Za-z_][A-Za-z0-9_]*)\b|(-?\d+(?:\.\d+)?)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`t-${keyIdx++}`}>{line.slice(lastIndex, match.index)}</Fragment>,
      );
    }
    const [full, strLit, ident, numLit] = match;
    if (strLit) {
      nodes.push(
        <span key={`s-${keyIdx++}`} className="text-[#F8C88E]">
          {strLit}
        </span>,
      );
    } else if (ident) {
      if (KEYWORD_SET.has(ident)) {
        nodes.push(
          <span key={`kw-${keyIdx++}`} className="font-medium text-[var(--heat-100)]">
            {ident}
          </span>,
        );
      } else if (/^[A-Z]/.test(ident)) {
        nodes.push(
          <span key={`ty-${keyIdx++}`} className="text-[#FFFFFF]">
            {ident}
          </span>,
        );
      } else {
        nodes.push(
          <span key={`id-${keyIdx++}`} className="text-[#D6D3D1]">
            {ident}
          </span>,
        );
      }
    } else if (numLit) {
      nodes.push(
        <span key={`n-${keyIdx++}`} className="text-[#FF8A54]">
          {numLit}
        </span>,
      );
    } else {
      nodes.push(<Fragment key={`f-${keyIdx++}`}>{full}</Fragment>);
    }
    lastIndex = match.index + full.length;
  }

  if (lastIndex < line.length) {
    nodes.push(<Fragment key={`e-${keyIdx++}`}>{line.slice(lastIndex)}</Fragment>);
  }
  return nodes;
}

export function SyntaxHighlightedCode({
  code,
  mode,
  showLineNumbers = false,
}: SyntaxHighlightedCodeProps) {
  const lines = code.split("\n");
  return (
    <code>
      {lines.map((line, i) => (
        <span key={i} className="block">
          {showLineNumbers && (
            <span
              className="mr-4 inline-block w-4 select-none text-right text-[#454545] tabular-nums"
              aria-hidden="true"
            >
              {i + 1}
            </span>
          )}
          <span>{mode === "json" ? renderJsonLine(line) : renderCodeLine(line)}</span>
        </span>
      ))}
    </code>
  );
}
