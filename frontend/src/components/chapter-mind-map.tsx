"use client";

import { useMemo, useState } from "react";

type MindMapNodeType = "core" | "subconcept" | "example";
type MindMapRelation = "defines" | "requires" | "part_of" | "leads_to" | "example_of";

type MindMapData = {
  nodes: Array<{
    id: string;
    label: string;
    type: MindMapNodeType;
    description: string;
  }>;
  edges: Array<{
    from: string;
    to: string;
    relation: MindMapRelation;
  }>;
};

type LegacyMindMapData = {
  title?: string;
  central_topic?: string;
  branches?: Array<{
    title?: string;
    summary?: string;
    children?: Array<{
      title?: string;
      details?: string[];
    }>;
  }>;
};

type NodePayload = {
  label: string;
  type: MindMapNodeType;
  description: string;
  selected?: boolean;
};

const relationLabels: Record<MindMapRelation, string> = {
  defines: "Defines",
  requires: "Requires",
  part_of: "Part of",
  leads_to: "Leads to",
  example_of: "Example of",
};

const relationColors: Record<MindMapRelation, string> = {
  defines: "#2563eb",
  requires: "#7c3aed",
  part_of: "#10b981",
  leads_to: "#f97316",
  example_of: "#d97706",
};

const nodeTheme: Record<
  MindMapNodeType,
  { surface: string; accent: string; label: string; line: string }
> = {
  core: {
    surface: "border-slate-200 bg-white text-slate-950 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.24)]",
    accent: "text-emerald-700",
    label: "Core Concept",
    line: "#10b981",
  },
  subconcept: {
    surface:
      "border-emerald-300 bg-[linear-gradient(135deg,#0f766e_0%,#10b981_100%)] text-white shadow-[0_22px_54px_-34px_rgba(16,185,129,0.58)]",
    accent: "text-white/80",
    label: "Concept",
    line: "#34d399",
  },
  example: {
    surface: "border-amber-200 bg-amber-50 text-amber-950 shadow-[0_18px_40px_-34px_rgba(245,158,11,0.35)]",
    accent: "text-amber-700",
    label: "Example",
    line: "#f59e0b",
  },
};

function MindMapNodeCard({ data }: { data: NodePayload }) {
  const theme = nodeTheme[data.type];
  return (
    <div
      className={`rounded-2xl border px-4 py-3 transition-all ${theme.surface} ${
        data.type === "example" ? "min-h-[140px]" : "min-h-[160px]"
      }`}
      style={{
        outline: data.selected ? "3px solid rgba(15,23,42,0.12)" : undefined,
        transform: data.selected ? "translateY(-3px)" : undefined,
      }}
    >
      <p className={`text-[10px] font-black uppercase tracking-[0.24em] ${theme.accent}`}>
        {theme.label}
      </p>
      <h4 className="mt-2 text-sm font-black uppercase tracking-[0.06em]">
        {data.label}
      </h4>
      <p className="mt-2 line-clamp-4 text-xs leading-5 opacity-90">{data.description}</p>
    </div>
  );
}

function normalizeMindMap(input: MindMapData | LegacyMindMapData | null | undefined): MindMapData {
  const candidate = (input ?? {}) as Partial<MindMapData> & LegacyMindMapData;

  if (Array.isArray(candidate.nodes) && Array.isArray(candidate.edges)) {
    return {
      nodes: candidate.nodes.filter(
        (node): node is MindMapData["nodes"][number] =>
          !!node &&
          typeof node.id === "string" &&
          typeof node.label === "string" &&
          (node.type === "core" || node.type === "subconcept" || node.type === "example") &&
          typeof node.description === "string",
      ),
      edges: candidate.edges.filter(
        (edge): edge is MindMapData["edges"][number] =>
          !!edge &&
          typeof edge.from === "string" &&
          typeof edge.to === "string" &&
          (edge.relation === "defines" ||
            edge.relation === "requires" ||
            edge.relation === "part_of" ||
            edge.relation === "leads_to" ||
            edge.relation === "example_of"),
      ),
    };
  }

  if (typeof candidate.central_topic === "string" && Array.isArray(candidate.branches)) {
    const nodes: MindMapData["nodes"] = [];
    const edges: MindMapData["edges"] = [];
    const usedIds = new Set<string>();

    const makeId = (value: string) => {
      const base =
        value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "node";
      let next = base;
      let suffix = 2;
      while (usedIds.has(next)) {
        next = `${base}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(next);
      return next;
    };

    const coreLabel = candidate.central_topic.trim() || candidate.title?.trim() || "Chapter Topic";
    const coreId = makeId(coreLabel);
    nodes.push({
      id: coreId,
      label: coreLabel,
      type: "core",
      description: candidate.title?.trim() || "Primary chapter concept.",
    });

    candidate.branches.forEach((branch, branchIndex) => {
      if (!branch?.title) return;
      const branchId = makeId(branch.title);
      nodes.push({
        id: branchId,
        label: branch.title,
        type: "subconcept",
        description: branch.summary?.trim() || `Supporting concept ${branchIndex + 1}.`,
      });
      edges.push({ from: branchId, to: coreId, relation: "part_of" });

      (branch.children ?? []).forEach((child, childIndex) => {
        if (!child?.title) return;
        const childId = makeId(`${branch.title}-${child.title}-${childIndex}`);
        nodes.push({
          id: childId,
          label: child.title,
          type: "example",
          description: child.details?.join(" ").trim() || `Example related to ${branch.title}.`,
        });
        edges.push({ from: childId, to: branchId, relation: "example_of" });
      });
    });

    return { nodes, edges };
  }

  return { nodes: [], edges: [] };
}

export function ChapterMindMap(props: { mindMap: MindMapData | LegacyMindMapData }) {
  const mindMap = useMemo(() => normalizeMindMap(props.mindMap), [props.mindMap]);
  const nodeById = useMemo(
    () => new Map(mindMap.nodes.map((node) => [node.id, node])),
    [mindMap.nodes],
  );
  const coreNode =
    mindMap.nodes.find((node) => node.type === "core") ?? mindMap.nodes[0] ?? null;
  const initialSelectedNodeId = coreNode?.id ?? "";
  const [selectedNodeId, setSelectedNodeId] = useState(initialSelectedNodeId);
  const selectedNode =
    nodeById.get(selectedNodeId) ?? coreNode;

  const conceptNodes = useMemo(
    () =>
      mindMap.nodes
        .filter((node) => node.type === "subconcept")
        .sort((left, right) => left.label.localeCompare(right.label)),
    [mindMap.nodes],
  );

  const examplesByParent = useMemo(() => {
    const grouped = new Map<string, MindMapData["nodes"]>();
    for (const concept of conceptNodes) {
      grouped.set(concept.id, []);
    }

    for (const edge of mindMap.edges) {
      if (edge.relation !== "example_of") continue;
      const source = nodeById.get(edge.from);
      const target = nodeById.get(edge.to);
      if (source?.type === "example" && target?.type === "subconcept") {
        grouped.get(target.id)?.push(source);
      }
      if (target?.type === "example" && source?.type === "subconcept") {
        grouped.get(source.id)?.push(target);
      }
    }

    for (const items of grouped.values()) {
      items.sort((left, right) => left.label.localeCompare(right.label));
    }

    return grouped;
  }, [conceptNodes, mindMap.edges, nodeById]);

  const groupedConnections = useMemo(() => {
    if (!selectedNode) return [] as Array<{ relation: MindMapRelation; items: MindMapData["nodes"] }>;

    const relationOrder: MindMapRelation[] = [
      "requires",
      "defines",
      "part_of",
      "leads_to",
      "example_of",
    ];

    return relationOrder
      .map((relation) => {
        const items = mindMap.edges
          .filter(
            (edge) =>
              edge.relation === relation &&
              (edge.from === selectedNode.id || edge.to === selectedNode.id),
          )
          .map((edge) => nodeById.get(edge.from === selectedNode.id ? edge.to : edge.from))
          .filter((node): node is NonNullable<typeof node> => !!node);
        return { relation, items };
      })
      .filter((group) => group.items.length > 0);
  }, [mindMap.edges, nodeById, selectedNode]);

  const conceptCount = mindMap.nodes.filter((node) => node.type === "subconcept").length;
  const exampleCount = mindMap.nodes.filter((node) => node.type === "example").length;
  const selectedExamples =
    (selectedNode?.type === "subconcept" && selectedNode
      ? examplesByParent.get(selectedNode.id)
      : selectedNode?.type === "core" && conceptNodes[0]
        ? examplesByParent.get(conceptNodes[0].id)
        : []) ?? [];

  if (!mindMap.nodes.length) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-5 text-sm text-amber-900">
        Mind map data is unavailable or still using an unsupported format. Regenerate the mind map to refresh it.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[32px] border border-emerald-200/80 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.18),_transparent_44%),linear-gradient(180deg,_#f7fffc_0%,_#ffffff_64%,_#f8fafc_100%)] p-4 shadow-[0_28px_80px_-48px_rgba(16,185,129,0.55)] sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-[10px] font-black uppercase tracking-[0.34em] text-emerald-700">
              Mind Map
            </p>
            <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-950">
              {coreNode?.label ?? "Concept Graph"}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Study layout organized into a main idea, supporting concepts, and concrete examples.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">
              {conceptCount} concepts
            </span>
            <span className="rounded-full border border-amber-200 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
              {exampleCount} examples
            </span>
          </div>
        </div>

        <div className="hidden gap-5 xl:grid xl:grid-cols-[minmax(0,1.25fr)_360px]">
          <div className="space-y-5 overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5">
            {coreNode ? (
              <div className="rounded-[26px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6">
                <div className="mx-auto max-w-xl">
                  <MindMapNodeCard
                    data={{
                      label: coreNode.label,
                      type: coreNode.type,
                      description: coreNode.description,
                      selected: selectedNode?.id === coreNode.id,
                    }}
                  />
                </div>
              </div>
            ) : null}

            <div className="border-b border-slate-100 px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                Learning Structure
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Start from the core concept, then move through the key supporting ideas and examples.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {conceptNodes.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className="text-left"
                >
                  <MindMapNodeCard
                    data={{
                      label: node.label,
                      type: node.type,
                      description: node.description,
                      selected: selectedNode?.id === node.id,
                    }}
                  />
                </button>
              ))}
            </div>

            <div className="rounded-[26px] border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                    Worked Examples
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Examples tied to the selected concept are shown here for focused revision.
                  </p>
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">
                  {selectedExamples.length} items
                </span>
              </div>

              {selectedExamples.length ? (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {selectedExamples.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className="text-left"
                    >
                      <MindMapNodeCard
                        data={{
                          label: node.label,
                          type: node.type,
                          description: node.description,
                          selected: selectedNode?.id === node.id,
                        }}
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm leading-6 text-slate-600">
                  Select a concept card to view its most relevant examples.
                </div>
              )}
            </div>
          </div>

          <aside className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-44px_rgba(15,23,42,0.2)]">
            {selectedNode ? (
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.28em] text-emerald-700">
                    {nodeTheme[selectedNode.type].label}
                  </p>
                  <h4 className="mt-2 text-xl font-black tracking-tight text-slate-950">
                    {selectedNode.label}
                  </h4>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {selectedNode.description}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
                    Study Tip
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    Focus on how this node connects to nearby concepts before moving to examples.
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-700">
                    Connections
                  </p>

                  {groupedConnections.length ? (
                    groupedConnections.map((group) => (
                      <div
                        key={group.relation}
                        className="rounded-2xl border border-emerald-100 bg-emerald-50/55 p-4"
                      >
                        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
                          {relationLabels[group.relation]}
                        </p>
                        <div className="mt-3 space-y-3">
                          {group.items.map((node) => (
                            <button
                              key={`${group.relation}-${node.id}`}
                              type="button"
                              onClick={() => setSelectedNodeId(node.id)}
                              className="block w-full rounded-xl border border-white bg-white px-3 py-3 text-left transition hover:border-emerald-200 hover:bg-emerald-50"
                            >
                              <p className="text-sm font-semibold text-slate-900">{node.label}</p>
                              <p className="mt-1 text-xs leading-5 text-slate-600">
                                {node.description}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-600">
                      No direct relationships are visible for this node yet.
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </aside>
        </div>

        <div className="space-y-4 xl:hidden">
          {mindMap.nodes.map((node) => {
            const nodeEdges = mindMap.edges.filter(
              (edge) => edge.from === node.id || edge.to === node.id,
            );
            return (
              <article
                key={node.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className={`text-[10px] font-black uppercase tracking-[0.24em] ${nodeTheme[node.type].accent}`}>
                      {nodeTheme[node.type].label}
                    </p>
                    <h4 className="mt-2 text-base font-black text-slate-900">{node.label}</h4>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">
                    {nodeEdges.length} links
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{node.description}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {nodeEdges.map((edge, index) => {
                    const relatedId = edge.from === node.id ? edge.to : edge.from;
                    const related = nodeById.get(relatedId);
                    return (
                      <button
                        key={`${node.id}-${edge.relation}-${index}`}
                        type="button"
                        onClick={() => {
                          if (related) {
                            setSelectedNodeId(related.id);
                          }
                        }}
                        className="rounded-xl border border-white bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-700"
                      >
                        {relationLabels[edge.relation]}: {related?.label ?? "Unknown node"}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
