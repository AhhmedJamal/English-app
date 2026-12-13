import roadmapTreeData from "@/data/roadmapTree.json";

export interface RoadmapNode {
  name: string;
  children: RoadmapNode[];
}

interface RoadmapTreeJson {
  frontend: RoadmapNode[];
  backend: RoadmapNode[];
}

export interface RoadmapPointItem {
  index: number;
  key: string;
  branchName: string;
  branchOrder: number;
  groupPath: string[];
  pointName: string;
  category: "Frontend" | "Backend";
}

const treeData = roadmapTreeData as RoadmapTreeJson;

function collectLeafPoints(
  node: RoadmapNode,
  branchName: string,
  branchOrder: number,
  category: "Frontend" | "Backend",
  ancestors: string[],
  out: RoadmapPointItem[]
) {
  if (!node.children || node.children.length === 0) {
    out.push({
      index: out.length,
      key: `${branchName}::${ancestors.join(">")}::${node.name}`,
      branchName,
      branchOrder,
      groupPath: ancestors,
      pointName: node.name,
      category,
    });
    return;
  }

  for (const child of node.children) {
    collectLeafPoints(
      child,
      branchName,
      branchOrder,
      category,
      [...ancestors, node.name],
      out
    );
  }
}

export const ALL_ROADMAP_POINTS: RoadmapPointItem[] = (() => {
  const list: RoadmapPointItem[] = [];
  let branchOrder = 1;

  for (const branch of treeData.frontend) {
    for (const child of branch.children) {
      collectLeafPoints(child, branch.name, branchOrder, "Frontend", [], list);
    }
    branchOrder++;
  }

  for (const branch of treeData.backend) {
    for (const child of branch.children) {
      collectLeafPoints(child, branch.name, branchOrder, "Backend", [], list);
    }
    branchOrder++;
  }

  return list;
})();

export function findPointIndexByBranch(branchName: string): number {
  const idx = ALL_ROADMAP_POINTS.findIndex(
    (p) => p.branchName.toLowerCase() === branchName.toLowerCase()
  );
  return idx >= 0 ? idx : 0;
}

export function findPointIndexByLeaf(
  branchName: string,
  groupPath: string[],
  pointName: string
): number {
  const targetKey = `${branchName}::${groupPath.join(">")}::${pointName}`.toLowerCase();
  const exact = ALL_ROADMAP_POINTS.findIndex(
    (p) => p.key.toLowerCase() === targetKey
  );
  if (exact >= 0) return exact;

  const fallback = ALL_ROADMAP_POINTS.findIndex(
    (p) =>
      p.branchName.toLowerCase() === branchName.toLowerCase() &&
      p.pointName.toLowerCase() === pointName.toLowerCase()
  );
  return fallback >= 0 ? fallback : 0;
}
