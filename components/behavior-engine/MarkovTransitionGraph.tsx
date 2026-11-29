'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
// d3's package.json declares sideEffects:false, so bundlers may drop the prototype patch that adds
// selection.transition(); import it explicitly.
import 'd3-transition';
import { RotateCcw } from 'lucide-react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { ARCHETYPE_IDS, ARCHETYPE_META } from '@/lib/behavior-engine/engine';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import type { SandboxMarkovModel } from '@/lib/behavior-engine/policy-sandbox';
import type { ArchetypeId, EngineResult } from '@/lib/behavior-engine/types';

interface MarkovTransitionGraphProps {
  result: EngineResult;
  sandboxModel: SandboxMarkovModel;
  sandboxWinner: SandboxMarkovModel['topActionByState'][ArchetypeId];
}

type GraphMode = 'sandbox_policy' | 'top_action' | 'empirical';

interface GraphNodeDatum extends d3.SimulationNodeDatum {
  id: ArchetypeId;
  label: string;
  shortLabel: string;
  anchorX: number;
  anchorY: number;
  radius: number;
  isCurrent: boolean;
  stationaryProb: number;
  nextStepProb: number;
  reward: number;
}

interface NodeMetricSnapshot {
  radius: number;
  isCurrent: boolean;
  stationaryProb: number;
  nextStepProb: number;
  reward: number;
}

interface GraphLinkMeta {
  key: string;
  sourceId: ArchetypeId;
  targetId: ArchetypeId;
  prob: number;
  empiricalCount: number;
  isSelf: boolean;
}

interface GraphLinkDatum extends d3.SimulationLinkDatum<GraphNodeDatum> {
  key: string;
  sourceId: ArchetypeId;
  targetId: ArchetypeId;
  prob: number;
  empiricalCount: number;
  isSelf: boolean;
}

interface D3ControllerUpdateParams {
  nodeMetrics: Record<ArchetypeId, NodeMetricSnapshot>;
  linksMeta: GraphLinkMeta[];
  activeFocusState: ArchetypeId;
  hoveredEdgeKey: string | null;
  statusTagText: string;
  showHeatmap: boolean;
  shortLabels: Record<ArchetypeId, string>;
}

interface D3GraphController {
  update: (params: D3ControllerUpdateParams) => void;
  resetLayout: () => void;
  destroy: () => void;
}

const SVG_WIDTH = 720;
const SVG_HEIGHT = 440;
const CX = SVG_WIDTH / 2;
const CY = SVG_HEIGHT / 2;

const STATE_PALETTE: Record<
  ArchetypeId,
  { stroke: string; fill: string; text: string }
> = {
  receptive_warm: {
    stroke: '#059669',
    fill: '#ECFDF5',
    text: '#065F46',
  },
  analytical_neutral: {
    stroke: '#2563EB',
    fill: '#EFF6FF',
    text: '#1E40AF',
  },
  guarded_defensive: {
    stroke: '#D97706',
    fill: '#FFFBEB',
    text: '#92400E',
  },
  withdrawn_low_bandwidth: {
    stroke: '#475569',
    fill: '#F1F5F9',
    text: '#1E293B',
  },
  volatile_high_arousal: {
    stroke: '#E11D48',
    fill: '#FFF1F2',
    text: '#9F1239',
  },
};

const INITIAL_ANGLES: Record<ArchetypeId, number> = {
  analytical_neutral: -Math.PI / 2,
  receptive_warm: -Math.PI / 2 + (Math.PI * 2) / 5,
  volatile_high_arousal: -Math.PI / 2 + ((Math.PI * 2) * 2) / 5,
  withdrawn_low_bandwidth: -Math.PI / 2 + ((Math.PI * 2) * 3) / 5,
  guarded_defensive: -Math.PI / 2 + ((Math.PI * 2) * 4) / 5,
};

function computeEdgeGeometry(link: GraphLinkDatum): {
  path: string;
  labelX: number;
  labelY: number;
} {
  const s = link.source as GraphNodeDatum;
  const t = link.target as GraphNodeDatum;
  const sx = s.x ?? s.anchorX;
  const sy = s.y ?? s.anchorY;
  const tx = t.x ?? t.anchorX;
  const ty = t.y ?? t.anchorY;

  if (link.isSelf || s.id === t.id) {
    const theta = Math.atan2(sy - CY, sx - CX);
    const r = s.radius;
    const startAngle = theta - 0.42;
    const endAngle = theta + 0.42;
    const p1x = sx + (r + 2) * Math.cos(startAngle);
    const p1y = sy + (r + 2) * Math.sin(startAngle);
    const p2x = sx + (r + 8) * Math.cos(endAngle);
    const p2y = sy + (r + 8) * Math.sin(endAngle);

    const reach = r + 62;
    const cp1x = sx + reach * Math.cos(theta - 0.58);
    const cp1y = sy + reach * Math.sin(theta - 0.58);
    const cp2x = sx + reach * Math.cos(theta + 0.58);
    const cp2y = sy + reach * Math.sin(theta + 0.58);

    const lx = sx + (r + 51) * Math.cos(theta);
    const ly = sy + (r + 51) * Math.sin(theta);

    return {
      path: `M ${p1x.toFixed(1)},${p1y.toFixed(1)} C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`,
      labelX: lx,
      labelY: ly,
    };
  }

  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  const bend = Math.min(34, Math.max(18, dist * 0.14));
  const cpx = (sx + tx) / 2 + nx * bend;
  const cpy = (sy + ty) / 2 + ny * bend;

  const sTanX = cpx - sx;
  const sTanY = cpy - sy;
  const sLen = Math.hypot(sTanX, sTanY) || 1;
  const startX = sx + (sTanX / sLen) * (s.radius + 2);
  const startY = sy + (sTanY / sLen) * (s.radius + 2);

  const eTanX = tx - cpx;
  const eTanY = ty - cpy;
  const eLen = Math.hypot(eTanX, eTanY) || 1;
  const endX = tx - (eTanX / eLen) * (t.radius + 9);
  const endY = ty - (eTanY / eLen) * (t.radius + 9);

  const midX = 0.25 * startX + 0.5 * cpx + 0.25 * endX + nx * 7;
  const midY = 0.25 * startY + 0.5 * cpy + 0.25 * endY + ny * 7;

  return {
    path: `M ${startX.toFixed(1)},${startY.toFixed(1)} Q ${cpx.toFixed(1)},${cpy.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`,
    labelX: midX,
    labelY: midY,
  };
}

function getHeatmapColor(prob: number): string {
  if (prob >= 0.35) return '#EF4444'; // Red-500
  if (prob >= 0.22) return '#F59E0B'; // Amber-500
  if (prob >= 0.12) return '#10B981'; // Emerald-500
  if (prob >= 0.05) return '#3B82F6'; // Blue-500
  return '#94A3B8'; // Slate-400
}

function createD3GraphController(
  svgEl: SVGSVGElement,
  handlers: {
    onSelectState: (id: ArchetypeId) => void;
    onHoverState: (id: ArchetypeId | null) => void;
    onHoverEdge: (key: string | null) => void;
  }
): D3GraphController {
  const nodes: GraphNodeDatum[] = ARCHETYPE_IDS.map((id) => {
    const angle = INITIAL_ANGLES[id];
    const anchorX = CX + Math.cos(angle) * 148;
    const anchorY = CY + Math.sin(angle) * 128;
    return {
      id,
      label: ARCHETYPE_META[id].label,
      shortLabel: ARCHETYPE_META[id].shortLabel,
      anchorX,
      anchorY,
      x: anchorX,
      y: anchorY,
      radius: 30,
      isCurrent: false,
      stationaryProb: 0.2,
      nextStepProb: 0.2,
      reward: 0,
    };
  });

  const nodeById = new Map<ArchetypeId, GraphNodeDatum>(nodes.map((n) => [n.id, n]));

  const svg = d3.select(svgEl);
  svg.selectAll('*').remove();

  const defs = svg.append('defs');

  defs
    .append('marker')
    .attr('id', 'arrow-muted')
    .attr('viewBox', '0 -4 8 8')
    .attr('refX', 7)
    .attr('refY', 0)
    .attr('markerUnits', 'userSpaceOnUse')
    .attr('markerWidth', 8)
    .attr('markerHeight', 8)
    .attr('orient', 'auto')
    .append('path')
    .attr('d', 'M0,-3.5L7.5,0L0,3.5Z')
    .attr('fill', '#CBD5E1');

  for (const arch of ARCHETYPE_IDS) {
    defs
      .append('marker')
      .attr('id', `arrow-${arch}`)
      .attr('viewBox', '0 -4.5 9 9')
      .attr('refX', 7.5)
      .attr('refY', 0)
      .attr('markerUnits', 'userSpaceOnUse')
      .attr('markerWidth', 9)
      .attr('markerHeight', 9)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L8.5,0L0,4Z')
      .attr('fill', STATE_PALETTE[arch].stroke);
  }

  const bgGroup = svg.append('g').attr('class', 'bg-guides');
  bgGroup
    .append('circle')
    .attr('cx', CX)
    .attr('cy', CY)
    .attr('r', 140)
    .attr('fill', 'none')
    .attr('stroke', '#EEF2F6')
    .attr('stroke-width', 1)
    .attr('stroke-dasharray', '3 4');

  bgGroup
    .append('line')
    .attr('x1', CX - 190)
    .attr('y1', CY)
    .attr('x2', CX + 190)
    .attr('y2', CY)
    .attr('stroke', '#F1F5F9')
    .attr('stroke-width', 1);

  bgGroup
    .append('line')
    .attr('x1', CX)
    .attr('y1', CY - 165)
    .attr('x2', CX)
    .attr('y2', CY + 165)
    .attr('stroke', '#F1F5F9')
    .attr('stroke-width', 1);

  svg.append('g').attr('class', 'links-layer');
  svg.append('g').attr('class', 'link-labels-layer');
  svg.append('g').attr('class', 'nodes-layer');

  const simulation = d3
    .forceSimulation<GraphNodeDatum, GraphLinkDatum>(nodes)
    .force(
      'link',
      d3
        .forceLink<GraphNodeDatum, GraphLinkDatum>([])
        .id((d) => d.id)
        .distance((d) => 210 - d.prob * 70)
        .strength((d) => 0.04 + d.prob * 0.14)
    )
    .force('charge', d3.forceManyBody().strength(-520))
    .force('collide', d3.forceCollide<GraphNodeDatum>().radius((d) => d.radius + 26))
    .force('x', d3.forceX<GraphNodeDatum>((d) => d.anchorX).strength(0.32))
    .force('y', d3.forceY<GraphNodeDatum>((d) => d.anchorY).strength(0.32))
    .alphaDecay(0.05);

  simulation.on('tick', () => {
    for (const n of nodes) {
      n.x = Math.max(76, Math.min(SVG_WIDTH - 76, n.x ?? n.anchorX));
      n.y = Math.max(66, Math.min(SVG_HEIGHT - 66, n.y ?? n.anchorY));
    }

    svg
      .select<SVGGElement>('.links-layer')
      .selectAll<SVGPathElement, GraphLinkDatum>('path.edge-path')
      .attr('d', (d) => computeEdgeGeometry(d).path);

    svg
      .select<SVGGElement>('.link-labels-layer')
      .selectAll<SVGTextElement, GraphLinkDatum>('text.edge-label')
      .attr('x', (d) => computeEdgeGeometry(d).labelX)
      .attr('y', (d) => computeEdgeGeometry(d).labelY);

    svg
      .select<SVGGElement>('.nodes-layer')
      .selectAll<SVGGElement, GraphNodeDatum>('g.state-node')
      .attr(
        'transform',
        (d) =>
          `translate(${(d.x ?? d.anchorX).toFixed(1)},${(d.y ?? d.anchorY).toFixed(1)})`
      );
  });

  const dragBehavior = d3
    .drag<SVGGElement, GraphNodeDatum>()
    .on('start', (event, d) => {
      if (!event.active) simulation.alphaTarget(0.25).restart();
      d.fx = d.x;
      d.fy = d.y;
    })
    .on('drag', (event, d) => {
      d.fx = Math.max(76, Math.min(SVG_WIDTH - 76, event.x));
      d.fy = Math.max(66, Math.min(SVG_HEIGHT - 66, event.y));
    })
    .on('end', (event, d) => {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    });

  return {
    update({
      nodeMetrics,
      linksMeta,
      activeFocusState,
      hoveredEdgeKey,
      statusTagText,
      showHeatmap,
      shortLabels,
    }) {
      for (const n of nodes) {
        const m = nodeMetrics[n.id];
        n.shortLabel = shortLabels[n.id];
        n.radius = m.radius;
        n.isCurrent = m.isCurrent;
        n.stationaryProb = m.stationaryProb;
        n.nextStepProb = m.nextStepProb;
        n.reward = m.reward;
      }

      const linksData: GraphLinkDatum[] = linksMeta.map((meta) => ({
        ...meta,
        source: nodeById.get(meta.sourceId)!,
        target: nodeById.get(meta.targetId)!,
      }));

      const nonSelfLinks = linksData.filter((l) => !l.isSelf);
      const linkForce = simulation.force('link') as
        | d3.ForceLink<GraphNodeDatum, GraphLinkDatum>
        | undefined;
      if (linkForce) {
        linkForce.links(nonSelfLinks);
      }
      simulation.alpha(0.08).restart();

      // 1. Join directed edges
      const edgeSel = svg
        .select<SVGGElement>('.links-layer')
        .selectAll<SVGPathElement, GraphLinkDatum>('path.edge-path')
        .data(linksData, (d) => d.key);

      edgeSel.exit().remove();

      const edgeEnter = edgeSel
        .enter()
        .append('path')
        .attr('class', 'edge-path')
        .attr('fill', 'none')
        .attr('stroke-linecap', 'round')
        .style('cursor', 'pointer')
        .attr('d', (d) => computeEdgeGeometry(d).path);

      const edgeMerged = edgeEnter.merge(edgeSel);

      edgeMerged
        .on('mouseenter', (_event, d) => handlers.onHoverEdge(d.key))
        .on('mouseleave', () => handlers.onHoverEdge(null))
        .on('click', (_event, d) => handlers.onSelectState(d.sourceId));

      edgeMerged
        .transition()
        .duration(180)
        .attr('d', (d) => computeEdgeGeometry(d).path)
        .attr('stroke', (d) => {
          if (showHeatmap) {
            return getHeatmapColor(d.prob);
          }
          const focused = d.sourceId === activeFocusState || d.key === hoveredEdgeKey;
          return focused ? STATE_PALETTE[d.sourceId].stroke : '#CBD5E1';
        })
        .attr('stroke-width', (d) => {
          const baseW = showHeatmap ? 1.5 + d.prob * 9 : 1.2 + d.prob * 7.5;
          return d.key === hoveredEdgeKey ? baseW + 1.4 : baseW;
        })
        .attr('stroke-opacity', (d) => {
          if (hoveredEdgeKey) {
            return d.key === hoveredEdgeKey ? 1 : 0.16;
          }
          if (showHeatmap) {
            return Math.max(0.45, Math.min(1, d.prob * 2.5));
          }
          return d.sourceId === activeFocusState ? 0.9 : 0.34;
        })
        .attr('marker-end', (d) => {
          const focused = d.sourceId === activeFocusState || d.key === hoveredEdgeKey;
          return focused ? `url(#arrow-${d.sourceId})` : 'url(#arrow-muted)';
        });

      // 2. Join probability labels
      const labelSel = svg
        .select<SVGGElement>('.link-labels-layer')
        .selectAll<SVGTextElement, GraphLinkDatum>('text.edge-label')
        .data(linksData, (d) => d.key);

      labelSel.exit().remove();

      const labelEnter = labelSel
        .enter()
        .append('text')
        .attr('class', 'edge-label')
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .style('font-family', 'var(--font-jetbrains-mono), ui-monospace, monospace')
        .style('font-size', '10px')
        .style('font-weight', '600')
        .style('pointer-events', 'none')
        .style('paint-order', 'stroke')
        .style('stroke', '#FAFBFD')
        .style('stroke-width', '4px')
        .style('stroke-linejoin', 'round');

      const labelMerged = labelEnter.merge(labelSel);

      labelMerged
        .text((d) => `${(d.prob * 100).toFixed(0)}%`)
        .attr('x', (d) => computeEdgeGeometry(d).labelX)
        .attr('y', (d) => computeEdgeGeometry(d).labelY)
        .transition()
        .duration(180)
        .attr('fill', (d) =>
          d.sourceId === activeFocusState || d.key === hoveredEdgeKey
            ? STATE_PALETTE[d.sourceId].text
            : '#94A3B8'
        )
        .attr('opacity', (d) => {
          if (hoveredEdgeKey) return d.key === hoveredEdgeKey ? 1 : 0;
          if (d.sourceId === activeFocusState) return d.prob >= 0.04 ? 1 : 0;
          return d.prob >= 0.25 ? 0.65 : 0;
        });

      // 3. Join state nodes
      const nodeSel = svg
        .select<SVGGElement>('.nodes-layer')
        .selectAll<SVGGElement, GraphNodeDatum>('g.state-node')
        .data(nodes, (d) => d.id);

      const nodeEnter = nodeSel
        .enter()
        .append('g')
        .attr('class', 'state-node')
        // Keyboard and screen-reader access: each state is a focusable button.
        .attr('tabindex', 0)
        .attr('role', 'button')
        .style('cursor', 'grab')
        .attr('transform', (d) => `translate(${d.x ?? d.anchorX},${d.y ?? d.anchorY})`);

      nodeEnter
        .append('circle')
        .attr('class', 'node-current-ring')
        .attr('fill', 'none')
        .attr('stroke-dasharray', '4 3')
        .attr('stroke-width', 1.75);

      nodeEnter
        .append('circle')
        .attr('class', 'node-body')
        .attr('stroke-width', 2);

      nodeEnter
        .append('text')
        .attr('class', 'node-pct')
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .attr('y', -1)
        .style('font-family', 'var(--font-jetbrains-mono), ui-monospace, monospace')
        .style('font-size', '12px')
        .style('font-weight', '700')
        .style('pointer-events', 'none');

      nodeEnter
        .append('text')
        .attr('class', 'node-title')
        .attr('text-anchor', 'middle')
        .style('font-family', 'var(--font-jakarta), system-ui, sans-serif')
        .style('font-size', '11.5px')
        .style('font-weight', '600')
        .style('pointer-events', 'none')
        .style('paint-order', 'stroke')
        .style('stroke', '#FAFBFD')
        .style('stroke-width', '4px');

      nodeEnter
        .append('text')
        .attr('class', 'node-status-tag')
        .attr('text-anchor', 'middle')
        .style('font-family', 'var(--font-jetbrains-mono), ui-monospace, monospace')
        .style('font-size', '9px')
        .style('font-weight', '700')
        .style('letter-spacing', '0.06em')
        .style('pointer-events', 'none');

      const nodeMerged = nodeEnter.merge(nodeSel);

      nodeMerged
        .call(dragBehavior)
        .on('mouseenter', (_event, d) => handlers.onHoverState(d.id))
        .on('mouseleave', () => handlers.onHoverState(null))
        .on('click', (_event, d) => handlers.onSelectState(d.id))
        .on('focus', (_event, d) => handlers.onHoverState(d.id))
        .on('blur', () => handlers.onHoverState(null))
        .on('keydown', (event: KeyboardEvent, d) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handlers.onSelectState(d.id);
          }
        });

      nodeMerged.attr('aria-label', (d) => {
        const metric = nodeMetrics[d.id];
        const pct = metric ? ` ${Math.round(metric.nextStepProb * 100)}%` : '';
        return `${shortLabels[d.id]}${pct}`;
      });
      nodeMerged.attr('aria-pressed', (d) => String(d.id === activeFocusState));

      nodeMerged
        .select<SVGCircleElement>('circle.node-current-ring')
        .transition()
        .duration(180)
        .attr('r', (d) => d.radius + 7)
        .attr('stroke', (d) => (d.isCurrent ? STATE_PALETTE[d.id].stroke : 'transparent'))
        .attr('opacity', (d) => (d.isCurrent ? 0.9 : 0));

      nodeMerged
        .select<SVGCircleElement>('circle.node-body')
        .transition()
        .duration(180)
        .attr('r', (d) => d.radius)
        .attr('fill', (d) => STATE_PALETTE[d.id].fill)
        .attr('stroke', (d) => STATE_PALETTE[d.id].stroke)
        .attr('stroke-width', (d) => (d.id === activeFocusState ? 2.8 : 1.75));

      nodeMerged
        .select<SVGTextElement>('text.node-pct')
        .text((d) => `${(d.stationaryProb * 100).toFixed(0)}%`)
        .attr('fill', (d) => STATE_PALETTE[d.id].text);

      nodeMerged
        .select<SVGTextElement>('text.node-title')
        .text((d) => d.shortLabel)
        .attr('y', (d) => d.radius + 16)
        .attr('fill', (d) => (d.id === activeFocusState ? '#0F172A' : '#334155'));

      nodeMerged
        .select<SVGTextElement>('text.node-status-tag')
        .text((d) => (d.isCurrent ? statusTagText : ''))
        .attr('y', (d) => -(d.radius + 12))
        .attr('fill', (d) => STATE_PALETTE[d.id].stroke);
    },
    resetLayout() {
      for (const n of nodes) {
        n.fx = null;
        n.fy = null;
        n.x = n.anchorX;
        n.y = n.anchorY;
        n.vx = 0;
        n.vy = 0;
      }
      simulation.alpha(0.35).restart();
    },
    destroy() {
      simulation.stop();
    },
  };
}

export function MarkovTransitionGraph({
  result,
  sandboxModel,
  sandboxWinner,
}: MarkovTransitionGraphProps) {
  const { isSimple } = useComplexityMode();
  const { language, t } = useLanguage();
  const gText = SANDBOX_I18N[language].graph;

  const [graphMode, setGraphMode] = useState<GraphMode>('sandbox_policy');
  const [minProb, setMinProb] = useState<number>(0.08);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [selectedState, setSelectedState] = useState<ArchetypeId>(
    result.latestSnapshot?.archetype ?? 'receptive_warm'
  );
  const [hoveredState, setHoveredState] = useState<ArchetypeId | null>(null);
  const [hoveredEdgeKey, setHoveredEdgeKey] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const controllerRef = useRef<D3GraphController | null>(null);

  const currentArchetype = result.latestSnapshot?.archetype ?? null;
  const activeFocusState = hoveredState ?? selectedState;
  const effectiveGraphMode: GraphMode = isSimple ? 'sandbox_policy' : graphMode;

  const activeMatrix = useMemo(() => {
    if (effectiveGraphMode === 'sandbox_policy') return sandboxModel.inducedMatrix;
    if (effectiveGraphMode === 'top_action') {
      return result.transitions.probabilitiesByAction[sandboxWinner];
    }
    return result.transitions.aggregateProbabilities;
  }, [effectiveGraphMode, result.transitions, sandboxModel.inducedMatrix, sandboxWinner]);

  const activeCounts = useMemo(() => {
    if (effectiveGraphMode === 'top_action') {
      return result.transitions.countsByAction[sandboxWinner];
    }
    return result.transitions.aggregateCounts;
  }, [effectiveGraphMode, result.transitions, sandboxWinner]);

  const { nodeMetrics, linksMeta, edgeMetaMap } = useMemo(() => {
    const metrics = {} as Record<ArchetypeId, NodeMetricSnapshot>;

    for (const id of ARCHETYPE_IDS) {
      const stationaryProb = sandboxModel.stationaryDist[id] ?? 0.2;
      const nextStepProb = sandboxModel.nextStepDist[id] ?? 0.2;
      metrics[id] = {
        radius: Math.round(25 + Math.min(13, stationaryProb * 32)),
        isCurrent: id === currentArchetype,
        stationaryProb,
        nextStepProb,
        reward: result.rewardVector[id] ?? 0,
      };
    }

    const list: GraphLinkMeta[] = [];
    const map = new Map<string, GraphLinkMeta>();

    for (const from of ARCHETYPE_IDS) {
      for (const to of ARCHETYPE_IDS) {
        const prob = activeMatrix[from][to] ?? 0;
        const isFocusedEdge = from === activeFocusState;
        if (prob < minProb && !isFocusedEdge) continue;
        if (prob < 0.025) continue;

        const key = `${from}__${to}`;
        const meta: GraphLinkMeta = {
          key,
          sourceId: from,
          targetId: to,
          prob,
          empiricalCount: activeCounts[from]?.[to] ?? 0,
          isSelf: from === to,
        };
        list.push(meta);
        map.set(key, meta);
      }
    }

    return { nodeMetrics: metrics, linksMeta: list, edgeMetaMap: map };
  }, [
    activeCounts,
    activeFocusState,
    activeMatrix,
    currentArchetype,
    minProb,
    result.rewardVector,
    sandboxModel.nextStepDist,
    sandboxModel.stationaryDist,
  ]);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const controller = createD3GraphController(svgEl, {
      onSelectState: setSelectedState,
      onHoverState: setHoveredState,
      onHoverEdge: setHoveredEdgeKey,
    });
    controllerRef.current = controller;

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  const shortLabels = useMemo(
    () => ({
      receptive_warm: t.archetypes.receptive_warm.shortLabel,
      analytical_neutral: t.archetypes.analytical_neutral.shortLabel,
      guarded_defensive: t.archetypes.guarded_defensive.shortLabel,
      withdrawn_low_bandwidth: t.archetypes.withdrawn_low_bandwidth.shortLabel,
      volatile_high_arousal: t.archetypes.volatile_high_arousal.shortLabel,
    }),
    [t.archetypes]
  );

  const statusTagText = isSimple ? gText.nowTag : gText.currentTag;

  useEffect(() => {
    controllerRef.current?.update({
      nodeMetrics,
      linksMeta,
      activeFocusState,
      hoveredEdgeKey,
      statusTagText,
      showHeatmap,
      shortLabels,
    });
  }, [activeFocusState, hoveredEdgeKey, linksMeta, nodeMetrics, showHeatmap, shortLabels, statusTagText]);

  const handleResetLayout = () => {
    controllerRef.current?.resetLayout();
  };

  const hoveredEdge = hoveredEdgeKey ? edgeMetaMap.get(hoveredEdgeKey) ?? null : null;

  const focusedTopTransitions = useMemo(() => {
    return ARCHETYPE_IDS.map((to) => ({
      to,
      label: t.archetypes[to].shortLabel,
      prob: activeMatrix[activeFocusState][to] ?? 0,
      count: activeCounts[activeFocusState]?.[to] ?? 0,
    }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, 3);
  }, [activeCounts, activeFocusState, activeMatrix, t.archetypes]);

  const focusedActionLabel =
    t.actions[sandboxModel.topActionByState[activeFocusState]].shortLabel;

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4 flex flex-col justify-between h-full">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-950">
            {isSimple
              ? t.sandbox.graphTitleSimplified
              : t.sandbox.graphTitleTechnical}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isSimple
              ? t.sandbox.graphSubtitleSimplified
              : t.sandbox.graphSubtitleTechnical}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isSimple && (
            <div className="flex items-center gap-0.5 p-1 bg-[#F1F3F6] rounded-lg">
              {(
                [
                  {
                    id: 'sandbox_policy',
                    label: gText.modeSandboxAdvanced,
                  },
                  {
                    id: 'top_action',
                    label: gText.modeTopAdvanced,
                  },
                  {
                    id: 'empirical',
                    label: gText.modeEmpiricalAdvanced,
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGraphMode(opt.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    graphMode === opt.id
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowHeatmap(!showHeatmap)}
            title={gText.heatmapLegend}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showHeatmap
                ? 'bg-amber-600 text-white shadow-xs'
                : 'border border-[#E4E7EC] text-slate-600 hover:text-slate-950 hover:bg-slate-50'
            }`}
          >
            <span>🔥</span>
            <span>{gText.heatmapToggle}</span>
          </button>

          <button
            type="button"
            onClick={handleResetLayout}
            title={t.sandbox.reset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-[#E4E7EC] rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            {t.sandbox.reset}
          </button>
        </div>
      </div>

      {/* D3 Interactive SVG Canvas */}
      <div className="relative bg-[#FAFBFD] border border-[#E4E7EC] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-[#EEF2F6] bg-white/70 text-[11px] text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              {isSimple ? gText.nodeShareSimple : gText.nodeShareAdvanced}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-700">
              {isSimple ? gText.focusSimple : gText.focusAdvanced}{' '}
              {t.archetypes[activeFocusState].shortLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span>{isSimple ? gText.minChanceSimple : gText.thresholdAdvanced}</span>
            {[0.05, 0.12, 0.22].map((thresh) => (
              <button
                key={thresh}
                type="button"
                onClick={() => setMinProb(thresh)}
                className={`px-1.5 py-0.5 font-mono tabular-nums rounded text-[11px] cursor-pointer ${
                  minProb === thresh
                    ? 'bg-slate-950 text-white'
                    : 'bg-[#F1F3F6] text-slate-600 hover:text-slate-950'
                }`}
              >
                {Math.round(thresh * 100)}%+
              </button>
            ))}
          </div>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="w-full h-auto block select-none [&_g.state-node:focus-visible]:outline-2 [&_g.state-node:focus-visible]:outline-blue-600"
          role="group"
          aria-label={isSimple ? t.sandbox.graphTitleSimplified : t.sandbox.graphTitleTechnical}
        />

        {showHeatmap && (
          <div className="px-4 py-2 bg-amber-50/80 border-t border-amber-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-900">
            <span className="font-semibold flex items-center gap-1.5">
              <span>🔥</span>
              <span>{gText.heatmapLegend}:</span>
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono tabular-nums">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#94A3B8]" />&lt;5%</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />5-12%</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />12-22%</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />22-35%</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />&gt;35% (High Density)</span>
            </div>
          </div>
        )}

        {/* Compact Hover / Selection Readout Footer */}
        <div className="px-4 py-2 border-t border-[#EEF2F6] bg-white/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
          {hoveredEdge ? (
            <div className="flex items-center gap-2 font-mono tabular-nums text-slate-900">
              <span className="font-sans font-semibold">
                {t.archetypes[hoveredEdge.sourceId].shortLabel} →{' '}
                {t.archetypes[hoveredEdge.targetId].shortLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-blue-700 font-semibold" dir="ltr">
                {isSimple ? '' : 'P = '}
                {(hoveredEdge.prob * 100).toFixed(1)}%
              </span>
              {!isSimple && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-600" dir="ltr">N={hoveredEdge.empiricalCount}</span>
                </>
              )}
            </div>
          ) : (
            <span>
              {isSimple
                ? `${t.archetypes[activeFocusState].shortLabel}: ${focusedActionLabel}`
                : `${t.archetypes[activeFocusState].shortLabel} → π: ${focusedActionLabel}`}
            </span>
          )}
          <span className="font-mono tabular-nums text-slate-600">
            {linksMeta.length} {gText.transitionsShown}
          </span>
        </div>
      </div>

      {/* Focused State Outgoing Transition Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
        {focusedTopTransitions.map((item) => (
          <div
            key={item.to}
            className="bg-[#F6F7F9] rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-[11px] text-slate-600 truncate">
                {t.archetypes[activeFocusState].shortLabel} →
              </div>
              <div className="font-medium text-slate-950 truncate">{item.label}</div>
            </div>
            <div className="text-right font-mono tabular-nums shrink-0" dir="ltr">
              <div className="font-semibold text-blue-700">
                {(item.prob * 100).toFixed(1)}%
              </div>
              {!isSimple && (
                <div className="text-[11px] text-slate-600">N={item.count}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
