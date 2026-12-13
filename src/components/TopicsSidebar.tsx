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
import {
  ALL_ROADMAP_POINTS,
  findPointIndexByBranch,
  findPointIndexByLeaf,
  type RoadmapNode,
  type RoadmapPointItem,
} from "@/lib/roadmapPoints";
import type { CandidateAnswer } from "@/types/interview";

interface RoadmapTreeJson {
  frontend: RoadmapNode[];
  backend: RoadmapNode[];
}

interface TopicsSidebarProps {
  currentPoint: RoadmapPointItem;
  answersByPointKey: Record<string, CandidateAnswer>;
  onSelectPointIndex: (pointIndex: number) => void;
}

type SectionFilter = "all" | "frontend" | "backend";

const treeData = roadmapTreeData as RoadmapTreeJson;

function isPointAnswered(answer?: CandidateAnswer): boolean {
  if (!answer) return false;
  return Boolean(
    answer.selectedOptionId ||
      answer.explanationAnswer.trim().length > 0 ||
      (answer.codeAnswer.trim().length > 0 &&
        !answer.codeAnswer.trim().startsWith("// اكتب مثالاً عمليًا"))
  );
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
  currentPoint,
  answersByPointKey,
  onSelectPointIndex,
}: TopicsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("all");
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>(
    {}
  );

  const activeAncestorKeys = useMemo(() => {
    const set = new Set<string>();
    if (!currentPoint) return set;
    const branchKey = `branch:${currentPoint.branchName}`;
    set.add(branchKey);
    let pathAcc = branchKey;
    for (const grp of currentPoint.groupPath) {
      pathAcc = `${pathAcc}>${grp}`;
      set.add(pathAcc);
    }
    return set;
  }, [currentPoint]);

  const isKeyExpanded = (key: string): boolean => {
    if (normalizedQuery) return true;
    if (key in expandedNodes) return expandedNodes[key];
    return activeAncestorKeys.has(key);
  };

  const toggleExpand = (key: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [key]: !(key in prev ? prev[key] : activeAncestorKeys.has(key)),
    }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const frontendPoints = ALL_ROADMAP_POINTS.filter(
    (p) => p.category === "Frontend"
  );
  const backendPoints = ALL_ROADMAP_POINTS.filter(
    (p) => p.category === "Backend"
  );

  const totalAnswered = ALL_ROADMAP_POINTS.filter((p) =>
    isPointAnswered(answersByPointKey[p.key])
  ).length;
  const frontendAnswered = frontendPoints.filter((p) =>
    isPointAnswered(answersByPointKey[p.key])
  ).length;
  const backendAnswered = backendPoints.filter((p) =>
    isPointAnswered(answersByPointKey[p.key])
  ).length;

  const renderNestedNode = (
    node: RoadmapNode,
    branchName: string,
    parentPath: string,
    groupAncestors: string[],
    depth: number
  ) => {
    const nodeKey = `${parentPath}>${node.name}`;
    const hasChildren = node.children && node.children.length > 0;
    const isMatch =
      !normalizedQuery || nodeMatchesQuery(node, normalizedQuery);

    if (!isMatch) return null;

    const isExpanded = isKeyExpanded(nodeKey);
    const leafKey = `${branchName}::${groupAncestors.join(">")}::${node.name}`;
    const isPointActive =
      !hasChildren &&
      currentPoint?.key.toLowerCase() === leafKey.toLowerCase();
    const leafAnswer = !hasChildren ? answersByPointKey[leafKey] : undefined;
    const isLeafAnswered = isPointAnswered(leafAnswer);
    const isLeafSkipped = Boolean(leafAnswer?.isSkipped) && !isLeafAnswered;

    return (
      <li key={nodeKey} className="my-0.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) {
              toggleExpand(nodeKey);
            } else {
              const targetIdx = findPointIndexByLeaf(
                branchName,
                groupAncestors,
                node.name
              );
              onSelectPointIndex(targetIdx);
            }
          }}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-xs transition-colors ${
            isPointActive
              ? "bg-teal-500/20 font-semibold text-teal-300"
              : hasChildren
              ? "font-medium text-[#D1CEC7] hover:bg-[#232630] hover:text-[#F3F1EC]"
              : isLeafAnswered
              ? "text-emerald-300 hover:bg-[#232630]/70"
              : "text-[#9CA3AF] hover:bg-[#232630]/70 hover:text-[#F3F1EC]"
          }`}
          style={{ paddingLeft: `${depth * 10 + 8}px` }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown className="h-3 w-3 shrink-0 text-[#9CA3AF]" />
              ) : (
                <ChevronLeft className="h-3 w-3 shrink-0 rotate-180 text-[#6B7280]" />
              )
            ) : isLeafAnswered ? (
              <Check className="h-3 w-3 shrink-0 text-emerald-400" />
            ) : (
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  isPointActive
                    ? "bg-teal-400"
                    : isLeafSkipped
                    ? "bg-amber-400"
                    : "bg-[#4B5063]"
                }`}
              />
            )}
            <span className="truncate font-mono text-[11.5px]">
              {node.name}
            </span>
          </span>
          {hasChildren ? (
            <span className="shrink-0 font-mono text-[10px] text-[#6B7280]">
              {node.children.length}
            </span>
          ) : isPointActive ? (
            <span className="shrink-0 text-[10px] font-semibold text-teal-400">
              الآن
            </span>
          ) : null}
        </button>

        {hasChildren && isExpanded && (
          <ul className="ml-3 border-l border-[#262A34] pl-1">
            {node.children.map((child) =>
              renderNestedNode(
                child,
                branchName,
                nodeKey,
                [...groupAncestors, node.name],
                depth + 1
              )
            )}
          </ul>
        )}
      </li>
    );
  };

  const renderBranch = (branch: RoadmapNode, branchNumber: number) => {
    if (normalizedQuery && !nodeMatchesQuery(branch, normalizedQuery)) {
      return null;
    }

    const isActiveBranch =
      currentPoint?.branchName.toLowerCase() === branch.name.toLowerCase();

    const branchPoints = ALL_ROADMAP_POINTS.filter(
      (p) => p.branchName.toLowerCase() === branch.name.toLowerCase()
    );
    const branchAnsweredCount = branchPoints.filter((p) =>
      isPointAnswered(answersByPointKey[p.key])
    ).length;
    const isBranchComplete =
      branchPoints.length > 0 && branchAnsweredCount === branchPoints.length;

    const branchKey = `branch:${branch.name}`;
    const isExpanded = isKeyExpanded(branchKey);
    const totalSubPoints = countLeafAndSubNodes(branch);

    return (
      <div
        key={branchKey}
        className={`overflow-hidden rounded-lg border transition-colors ${
          isActiveBranch
            ? "border-teal-500/60 bg-[#20232C]"
            : isBranchComplete
            ? "border-[#2A2E39] bg-[#1B1D24] hover:border-[#3A3F4E]"
            : "border-[#242731] bg-[#15171C] hover:border-[#343846]"
        }`}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            toggleExpand(branchKey);
            if (!isActiveBranch) {
              onSelectPointIndex(findPointIndexByBranch(branch.name));
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleExpand(branchKey);
              if (!isActiveBranch) {
                onSelectPointIndex(findPointIndexByBranch(branch.name));
              }
            }
          }}
          className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-right select-none"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {isActiveBranch ? (
              <span className="h-2 w-2 shrink-0 rounded-full bg-teal-400" />
            ) : isBranchComplete ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <span className="h-2 w-2 shrink-0 rounded-full border border-[#4B5063]" />
            )}

            <span
              className={`truncate text-xs font-medium sm:text-[13px] ${
                isActiveBranch ? "text-[#F3F1EC]" : "text-[#D1CEC7]"
              }`}
            >
              <span className="ml-1 font-mono text-[11px] text-[#6B7280]">
                {branchNumber}.
              </span>
              <span dir="ltr" className="inline-block">
                {branch.name}
              </span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="font-mono text-[10px] text-[#6B7280]">
              {branchAnsweredCount > 0
                ? `${branchAnsweredCount}/${branchPoints.length}`
                : totalSubPoints}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#6B7280] transition-transform ${
                isExpanded ? "rotate-180 text-[#D1CEC7]" : ""
              }`}
            />
          </div>
        </div>

        {isExpanded && (
          <div
            dir="ltr"
            className="border-t border-[#262A34] bg-[#121317] px-2 py-1.5"
          >
            <ul className="space-y-0.5">
              {branch.children.map((child) =>
                renderNestedNode(child, branch.name, branchKey, [], 0)
              )}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-full shrink-0 lg:w-96">
      <div className="sticky top-20 rounded-xl border border-[#262A34] bg-[#191B21] p-4">
        <div className="mb-3 flex items-center justify-between border-b border-[#262A34] pb-3">
          <div>
            <h2 className="text-sm font-bold text-[#F3F1EC]">
              خريطة المواضيع
            </h2>
            <p className="text-[11px] text-[#9CA3AF]">
              تدرّج نقطة بنقطة أو اضغط على أي نقطة مباشرة
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExpandedNodes({})}
              title="طيّ جميع القوائم"
              className="rounded-md border border-[#2E323D] bg-[#1E2028] p-1.5 text-[#9CA3AF] transition-colors hover:border-[#3E4352] hover:text-[#F3F1EC]"
            >
              <ChevronsUp className="h-3.5 w-3.5" />
            </button>
            <span className="rounded-md border border-[#2E323D] bg-[#1E2028] px-2 py-1 font-mono text-xs font-medium text-[#D1CEC7]">
              {totalAnswered}/{ALL_ROADMAP_POINTS.length}
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-[#262A34] bg-[#121317] p-1 text-[11px] font-medium">
          <button
            type="button"
            onClick={() => setSectionFilter("all")}
            className={`rounded-md py-1.5 transition-colors ${
              sectionFilter === "all"
                ? "bg-[#232630] text-[#F3F1EC]"
                : "text-[#9CA3AF] hover:text-[#D1CEC7]"
            }`}
          >
            الكل ({ALL_ROADMAP_POINTS.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionFilter("frontend")}
            className={`rounded-md py-1.5 transition-colors ${
              sectionFilter === "frontend"
                ? "bg-[#232630] text-[#F3F1EC]"
                : "text-[#9CA3AF] hover:text-[#D1CEC7]"
            }`}
          >
            فرونت ({frontendPoints.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionFilter("backend")}
            className={`rounded-md py-1.5 transition-colors ${
              sectionFilter === "backend"
                ? "bg-[#232630] text-[#F3F1EC]"
                : "text-[#9CA3AF] hover:text-[#D1CEC7]"
            }`}
          >
            باك ({backendPoints.length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن موضوع أو نقطة..."
            className="w-full rounded-lg border border-[#262A34] bg-[#121317] py-2 pr-8 pl-3 text-xs text-[#F3F1EC] placeholder:text-[#6B7280] focus:border-[#4B5063] focus:outline-none"
          />
        </div>

        <nav className="max-h-[60vh] space-y-5 overflow-y-auto pl-1">
          {/* Frontend Section */}
          {(sectionFilter === "all" || sectionFilter === "frontend") && (
            <div>
              <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#2E323D] border-r-2 border-r-sky-400 bg-[#1E2028] px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <Monitor className="h-5 w-5 shrink-0 text-sky-400" />
                  <div>
                    <div className="text-sm font-bold text-[#F3F1EC] sm:text-[15px]">
                      الفرونت إند
                    </div>
                    <div
                      dir="ltr"
                      className="text-right font-mono text-[11px] text-[#9CA3AF]"
                    >
                      JS, React &amp; Next.js
                    </div>
                  </div>
                </div>
                <span className="rounded-md border border-[#343846] bg-[#252833] px-2.5 py-1 font-mono text-xs font-semibold text-[#E5E2DC]">
                  {frontendAnswered}/{frontendPoints.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {treeData.frontend.map((branch, idx) =>
                  renderBranch(branch, idx + 1)
                )}
              </div>
            </div>
          )}

          {/* Backend Section */}
          {(sectionFilter === "all" || sectionFilter === "backend") && (
            <div>
              <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#2E323D] border-r-2 border-r-teal-400 bg-[#1E2028] px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <Server className="h-5 w-5 shrink-0 text-teal-400" />
                  <div>
                    <div className="text-sm font-bold text-[#F3F1EC] sm:text-[15px]">
                      الباك إند
                    </div>
                    <div
                      dir="ltr"
                      className="text-right font-mono text-[11px] text-[#9CA3AF]"
                    >
                      PHP &amp; Laravel
                    </div>
                  </div>
                </div>
                <span className="rounded-md border border-[#343846] bg-[#252833] px-2.5 py-1 font-mono text-xs font-semibold text-[#E5E2DC]">
                  {backendAnswered}/{backendPoints.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {treeData.backend.map((branch, idx) =>
                  renderBranch(branch, treeData.frontend.length + idx + 1)
                )}
              </div>
            </div>
          )}
        </nav>
      </div>
    </aside>
  );
}
