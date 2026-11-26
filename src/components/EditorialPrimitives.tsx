"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export function MonoBadge({
  children,
  active = false,
  className = "",
}: {
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-0.5 font-mono text-[12px] font-medium ${
        active
          ? "border-[#F97316]/60 bg-[#F97316]/10 text-[#F97316]"
          : "border-[#292929] bg-[#141414] text-[#A3A3A3]"
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function EditorialCard({
  children,
  className = "",
  elevated = false,
}: {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
}) {
  return (
    <div
      className={`rounded-[6px] border border-[#292929] ${
        elevated ? "bg-[#1C1C1C]" : "bg-[#141414]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-[#292929] pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl space-y-2.5">
        {eyebrow && (
          <p className="text-[14px] font-medium text-[#A3A3A3]">{eyebrow}</p>
        )}
        <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#F5F3EE] sm:text-[34px]">
          {title}
        </h1>
        {description && (
          <p className="text-[16px] leading-[26px] text-[#A3A3A3]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="min-w-0 max-w-full sm:shrink-0">{action}</div>}
    </header>
  );
}

export interface CodeAnnotation {
  lines: string;
  explanation: string;
}

export function CodeViewer({
  filename,
  runtime,
  code,
  annotations,
}: {
  filename: string;
  runtime: string;
  code: string;
  annotations?: CodeAnnotation[];
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const lines = code.trimEnd().split("\n");

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[6px] border border-[#292929] bg-[#141414]">
        <div className="flex items-center justify-between border-b border-[#292929] bg-[#0A0A0A] px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[13px] font-medium text-[#F5F3EE]">
              {filename}
            </span>
            <span className="text-[13px] text-[#737373]">{runtime}</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[4px] border border-[#292929] bg-[#141414] px-3 py-1 text-[13px] text-[#A3A3A3] transition-colors hover:border-[#737373] hover:bg-[#1C1C1C] hover:text-[#F5F3EE]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#F97316]" />
                <span className="text-[#F97316]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <div className="overflow-x-auto p-4 font-mono text-[14px] leading-[24px]">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-[#1C1C1C]/60">
                  <td className="w-10 select-none pr-4 text-right align-top text-[13px] text-[#737373] tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre text-[#F5F3EE]">
                    {highlightJavaLine(line)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {annotations && annotations.length > 0 && (
        <div className="border-l-2 border-[#292929] pl-4">
          <p className="mb-2.5 text-[14px] font-medium text-[#F5F3EE]">
            Key lines explained
          </p>
          <ul className="space-y-2 text-[15px] leading-[24px] text-[#A3A3A3]">
            {annotations.map((ann) => (
              <li key={ann.lines} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                <span className="shrink-0 font-mono text-[13px] text-[#F97316] tabular-nums">
                  Lines {ann.lines}
                </span>
                <span>{ann.explanation}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const JAVA_KEYWORDS = new Set([
  "package",
  "import",
  "public",
  "private",
  "final",
  "class",
  "interface",
  "record",
  "extends",
  "implements",
  "return",
  "new",
  "if",
  "else",
  "for",
  "while",
  "void",
  "int",
  "long",
  "boolean",
  "var",
  "synchronized",
  "try",
  "catch",
  "throw",
  "static",
]);

function highlightJavaLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
    return <span className="text-[#737373]">{line}</span>;
  }
  const tokens = line.split(/(\b[A-Za-z_][A-Za-z0-9_]*\b|"[^"]*")/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith('"') && tok.endsWith('"')) {
      return (
        <span key={i} className="text-[#FB923C]">
          {tok}
        </span>
      );
    }
    if (JAVA_KEYWORDS.has(tok)) {
      return (
        <span key={i} className="text-[#FB923C]">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}
