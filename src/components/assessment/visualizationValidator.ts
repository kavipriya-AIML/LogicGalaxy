import type { VisualizationType } from '../../types/visualization';

export interface ValidationResult {
  valid: boolean;
  reason?: string;
}

const VALID_TYPES = new Set<VisualizationType>([
  'ordering',
  'sequence',
  'direction-grid',
  'relationship',
  'budget',
  'ratio',
  'bar-chart',
  'conversation',
  'team-board',
  'timeline',
  'database-table',
  'robot-grid',
]);

export function validateVisualizationData(
  type: string | undefined,
  data: unknown
): ValidationResult {
  if (!type) return { valid: false, reason: 'Visualization type missing.' };
  if (!VALID_TYPES.has(type as VisualizationType)) {
    return { valid: false, reason: `Unsupported visualization type: ${type}` };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, reason: 'Visualization data must be an object.' };
  }
  const d = data as Record<string, unknown>;

  switch (type as VisualizationType) {
    case 'ordering':
      if (!Array.isArray(d.items) || d.items.length < 2) {
        return { valid: false, reason: 'Ordering visualization needs at least 2 items.' };
      }
      if (!Array.isArray(d.constraints)) {
        return { valid: false, reason: 'Ordering visualization requires a constraints list.' };
      }
      return { valid: true };
    case 'sequence':
      if (!Array.isArray(d.items) || d.items.length < 3) {
        return { valid: false, reason: 'Sequence visualization needs at least 3 items.' };
      }
      return { valid: true };
    case 'direction-grid':
      if (
        typeof d.cols !== 'number' ||
        typeof d.rows !== 'number' ||
        !d.start ||
        typeof d.start !== 'object' ||
        !Array.isArray(d.instructions) ||
        d.instructions.length < 1
      ) {
        return { valid: false, reason: 'Direction grid needs cols, rows, start, and instructions.' };
      }
      return { valid: true };
    case 'relationship':
      if (!Array.isArray(d.nodes) || d.nodes.length < 2 || !Array.isArray(d.edges)) {
        return { valid: false, reason: 'Relationship diagram needs nodes and edges.' };
      }
      return { valid: true };
    case 'budget':
      if (typeof d.totalValue !== 'number' || d.totalValue <= 0 || !Array.isArray(d.segments) || d.segments.length < 2) {
        return { valid: false, reason: 'Budget visualization needs a positive totalValue and segments.' };
      }
      return { valid: true };
    case 'ratio':
      if (!Array.isArray(d.groups) || d.groups.length < 2) {
        return { valid: false, reason: 'Ratio visualization needs at least 2 groups.' };
      }
      return { valid: true };
    case 'bar-chart':
      if (!Array.isArray(d.points) || d.points.length < 2) {
        return { valid: false, reason: 'Bar chart visualization needs at least 2 data points.' };
      }
      return { valid: true };
    case 'conversation':
      if (!Array.isArray(d.participants) || !Array.isArray(d.messages) || d.messages.length < 1) {
        return { valid: false, reason: 'Conversation visualization needs participants and messages.' };
      }
      return { valid: true };
    case 'team-board':
      if (
        (!Array.isArray(d.members) || d.members.length === 0) &&
        (!Array.isArray(d.tradeOffs) || d.tradeOffs.length === 0)
      ) {
        return { valid: false, reason: 'Team board needs members or tradeOffs.' };
      }
      return { valid: true };
    case 'timeline':
      if (!Array.isArray(d.items) || d.items.length < 1) {
        return { valid: false, reason: 'Timeline visualization needs at least 1 item.' };
      }
      return { valid: true };
    case 'database-table':
      if (!Array.isArray(d.tables) || d.tables.length < 1) {
        return { valid: false, reason: 'Database visualization needs at least 1 table.' };
      }
      return { valid: true };
    case 'robot-grid':
      if (!d.codeSnippet && !d.start) {
        return { valid: false, reason: 'Robot visualization needs a codeSnippet or start state.' };
      }
      return { valid: true };
    default:
      return { valid: false, reason: `Unsupported visualization type: ${type}` };
  }
}
