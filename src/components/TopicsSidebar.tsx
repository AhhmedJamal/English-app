"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronsUp,
  Monitor,
  Search,
  Server,
} from "lucide-react";
import roadmapTreeData from "@/data/roadmapTree.json";
import type { CandidateAnswer, ClientQuestion } from "@/types/interview";

interface RoadmapNode {
  name: string;
  children: RoadmapNode[];
}

interface RoadmapTreeJson {
  frontend: RoadmapNode[];
  backend: RoadmapNode[];
}

interface TopicsSidebarProps {
  questions: ClientQuestion[];
  answers: Record<string, CandidateAnswer>;
  currentIndex: number;
  activeSubtopic: string | null;
  onSelectTopic: (index: number) => void;
  onSelectSubtopic: (branchTitle: string, pointName: string) => void;
}

type SectionFilter = "all" | "frontend" | "backend";

const treeData = roadmapTreeData as RoadmapTreeJson;

function isQuestionAnswered(
  question: ClientQuestion,
  answer?: CandidateAnswer
): boolean {
  if (!answer) return false;
  const hasOption = Boolean(answer.selectedOptionId);
  const effectiveCode =
    answer.codeAnswer.trim() &&
    answer.codeAnswer.trim() !== (question.codeStarter ?? "").trim();
  const hasExplanation = answer.explanationAnswer.trim().length > 0;
  return hasOption || Boolean(effectiveCode) || hasExplanation;
}

function nodeMatchesQuery(node: RoadmapNode, q: string): boolean {
  if (node.name.toLowerCase().includes(q)) return true;
  return node.children.some((child) => nodeMatchesQuery(child, q));
}

function countLeafAndSubNodes(node: RoadmapNode): number {
  let count = node.children.length;
  for (const child of node.children) {
    count += countLeafAndSubNodes(child);
  }
  return count;
}

export function TopicsSidebar({
  questions,
  answers,
  currentIndex,
  activeSubtopic,
  onSelectTopic,
  onSelectSubtopic,
}: TopicsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("all");
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>(
    () => {
      const initial: Record<string, boolean> = {};
      if (questions[currentIndex]) {
        initial[`branch:${questions[currentIndex].topicTitle}`] = true;
      }
      return initial;
    }
  );

  const questionIndexByTitle = useMemo(() => {
    const map = new Map<string, number>();
    questions.forEach((q, idx) => {
      map.set(q.topicTitle.toLowerCase(), idx);
    });
    return map;
  }, [questions]);

  const toggleExpand = (key: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const totalAnswered = questions.filter((q) =>
    isQuestionAnswered(q, answers[q.id])
  ).length;

  const frontendItems = questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => q.category === "Frontend");
  const backendItems = questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => q.category === "Backend");

  const frontendAnswered = frontendItems.filter(({ q }) =>
    isQuestionAnswered(q, answers[q.id])
  ).length;
  const backendAnswered = backendItems.filter(({ q }) =>
    isQuestionAnswered(q, answers[q.id])
  ).length;

  const renderNestedNode = (
    node: RoadmapNode,
    branchName: string,
    parentPath: string,
    depth: number
  ) => {
    const nodeKey = `${parentPath}>${node.name}`;
    const hasChildren = node.children && node.children.length > 0;
    const isMatch =
      !normalizedQuery || nodeMatchesQuery(node, normalizedQuery);

    if (!isMatch) return null;

    const isExpanded = Boolean(normalizedQuery ? true : expandedNodes[nodeKey]);
    const isSubtopicActive =
      activeSubtopic?.toLowerCase() ===
      `${branchName}::${node.name}`.toLowerCase();

    return (
      <li key={nodeKey} className="my-0.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) {
              toggleExpand(nodeKey);
            } else {
              onSelectSubtopic(branchName, node.name);
            }
          }}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-left text-xs transition-colors ${
            isSubtopicActive
              ? "bg-teal-500/15 font-medium text-teal-300"
              : hasChildren
              ? "font-medium text-zinc-300 hover:bg-zinc-800/70 hover:text-zinc-100"
              : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
          }`}
          style={{ paddingLeft: `${depth * 10 + 8}px` }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown className="h-3 w-3 shrink-0 text-zinc-400" />
              ) : (
                <ChevronLeft className="h-3 w-3 shrink-0 rotate-180 text-zinc-500" />
              )
            ) : (
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  isSubtopicActive ? "bg-teal-400" : "bg-zinc-700"
                }`}
              />
            )}
            <span className="truncate font-mono text-[11.5px]">
              {node.name}
            </span>
          </span>
          {hasChildren && (
            <span className="shrink-0 font-mono text-[10px] text-zinc-500">
              {node.children.length}
            </span>
          )}
        </button>

        {hasChildren && isExpanded && (
          <ul className="ml-3 border-l border-zinc-800 pl-1">
            {node.children.map((child) =>
              renderNestedNode(child, branchName, nodeKey, depth + 1)
            )}
          </ul>
        )}
      </li>
    );
  };

  const renderBranch = (branch: RoadmapNode) => {
    if (normalizedQuery && !nodeMatchesQuery(branch, normalizedQuery)) {
      return null;
    }

    const qIdx = questionIndexByTitle.get(branch.name.toLowerCase());
    const question = qIdx !== undefined ? questions[qIdx] : undefined;
    const isActive = qIdx !== undefined && qIdx === currentIndex;
    const answer = question ? answers[question.id] : undefined;
    const isAnswered = question ? isQuestionAnswered(question, answer) : false;
    const isSkipped = Boolean(answer?.isSkipped) && !isAnswered;

    const branchKey = `branch:${branch.name}`;
    const isExpanded = Boolean(
      normalizedQuery ? true : expandedNodes[branchKey]
    );
    const totalSubPoints = countLeafAndSubNodes(branch);

    return (
      <div
        key={branchKey}
        className={`overflow-hidden rounded-lg border transition-colors ${
          isActive
            ? "border-teal-500/60 bg-zinc-900"
            : isAnswered
            ? "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
            : "border-zinc-800/80 bg-[#09090B] hover:border-zinc-700"
        }`}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            toggleExpand(branchKey);
            if (qIdx !== undefined) {
              onSelectTopic(qIdx);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleExpand(branchKey);
              if (qIdx !== undefined) {
                onSelectTopic(qIdx);
              }
            }
          }}
          className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-right select-none"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {isActive ? (
              <span className="h-2 w-2 shrink-0 rounded-full bg-teal-400" />
            ) : isAnswered ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <span className="h-2 w-2 shrink-0 rounded-full border border-zinc-600" />
            )}

            <span
              className={`truncate text-xs font-medium sm:text-[13px] ${
                isActive ? "text-zinc-100" : "text-zinc-300"
              }`}
            >
              {question && (
                <span className="ml-1 font-mono text-[11px] text-zinc-500">
                  {question.orderIndex}.
                </span>
              )}
              <span dir="ltr" className="inline-block">
                {branch.name}
              </span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isSkipped && !isActive && (
              <span className="text-[10px] font-medium text-amber-400">
                تخطي
              </span>
            )}
            <span className="font-mono text-[10px] text-zinc-500">
              {totalSubPoints}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                isExpanded ? "rotate-180 text-zinc-300" : ""
              }`}
            />
          </div>
        </div>

        {isExpanded && (
          <div
            dir="ltr"
            className="border-t border-zinc-800/80 bg-[#09090B] px-2 py-1.5"
          >
            <ul className="space-y-0.5">
              {branch.children.map((child) =>
                renderNestedNode(child, branch.name, branchKey, 0)
              )}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-full shrink-0 lg:w-96">
      <div className="sticky top-20 rounded-xl border border-zinc-800 bg-[#111114] p-4">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              قائمة المواضيع
            </h2>
            <p
              dir="ltr"
              className="text-right font-mono text-[11px] text-zinc-500"
            >
              {questions.length} Topics
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExpandedNodes({})}
              title="طيّ جميع القوائم"
              className="rounded-md border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
            >
              <ChevronsUp className="h-3.5 w-3.5" />
            </button>
            <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-xs font-medium text-zinc-300">
              {totalAnswered}/{questions.length}
            </span>
          </div>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-zinc-800 bg-[#09090B] p-1 text-[11px] font-medium">
          <button
            type="button"
            onClick={() => setSectionFilter("all")}
            className={`rounded-md py-1.5 transition-colors ${
              sectionFilter === "all"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            الكل ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionFilter("frontend")}
            className={`rounded-md py-1.5 transition-colors ${
              sectionFilter === "frontend"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            فرونت ({frontendItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionFilter("backend")}
            className={`rounded-md py-1.5 transition-colors ${
              sectionFilter === "backend"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            باك ({backendItems.length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن موضوع أو نقطة..."
            className="w-full rounded-lg border border-zinc-800 bg-[#09090B] py-2 pr-8 pl-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
          />
        </div>

        <nav className="max-h-[60vh] space-y-5 overflow-y-auto pl-1">
          {/* Frontend Section (13 Branches) */}
          {(sectionFilter === "all" || sectionFilter === "frontend") && (
            <div>
              <div className="mb-2.5 flex items-center justify-between rounded-lg border border-zinc-800 border-r-2 border-r-sky-400 bg-zinc-900 px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <Monitor className="h-5 w-5 shrink-0 text-sky-400" />
                  <div>
                    <div className="text-sm font-bold text-zinc-100 sm:text-[15px]">
                      الفرونت إند
                    </div>
                    <div
                      dir="ltr"
                      className="text-right font-mono text-[11px] text-zinc-400"
                    >
                      JS, React &amp; Next.js
                    </div>
                  </div>
                </div>
                <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-200">
                  {frontendAnswered}/{frontendItems.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {treeData.frontend.map((branch) => renderBranch(branch))}
              </div>
            </div>
          )}

          {/* Backend Section (15 Branches) */}
          {(sectionFilter === "all" || sectionFilter === "backend") && (
            <div>
              <div className="mb-2.5 flex items-center justify-between rounded-lg border border-zinc-800 border-r-2 border-r-teal-400 bg-zinc-900 px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <Server className="h-5 w-5 shrink-0 text-teal-400" />
                  <div>
                    <div className="text-sm font-bold text-zinc-100 sm:text-[15px]">
                      الباك إند
                    </div>
                    <div
                      dir="ltr"
                      className="text-right font-mono text-[11px] text-zinc-400"
                    >
                      PHP &amp; Laravel
                    </div>
                  </div>
                </div>
                <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-200">
                  {backendAnswered}/{backendItems.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {treeData.backend.map((branch) => renderBranch(branch))}
              </div>
            </div>
          )}
        </nav>
      </div>
    </aside>
  );
}
