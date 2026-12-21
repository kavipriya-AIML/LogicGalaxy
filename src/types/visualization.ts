export type VisualizationType =
  | 'ordering'
  | 'sequence'
  | 'direction-grid'
  | 'relationship'
  | 'budget'
  | 'ratio'
  | 'bar-chart'
  | 'conversation'
  | 'team-board'
  | 'timeline'
  | 'database-table'
  | 'robot-grid';

export interface OrderingVisualData {
  items: string[];
  constraints: string[];
  slotCount?: number;
  label?: string;
}

export interface SequenceItem {
  label: string;
  shape?: 'circle' | 'square' | 'triangle' | 'diamond' | 'hexagon';
  color?: string;
  isMissing?: boolean;
}

export interface SequenceVisualData {
  items: SequenceItem[];
  caption?: string;
  category?: 'number' | 'shape' | 'color' | 'mixed';
}

export interface DirectionGridVisualData {
  cols: number;
  rows: number;
  start: { x: number; y: number; facing?: 'N' | 'E' | 'S' | 'W' };
  instructions: string[];
  landmarks?: Array<{ x: number; y: number; label: string; kind?: 'start' | 'obstacle' | 'goal' | 'info' }>;
  caption?: string;
}

export interface RelationshipNode {
  id: string;
  label: string;
  role?: 'premise' | 'claim' | 'entity' | 'factor' | 'option' | 'outcome';
}

export interface RelationshipEdge {
  from: string;
  to: string;
  label: string;
  kind?: 'implies' | 'blocks' | 'questions' | 'supports' | 'contradicts';
}

export interface RelationshipVisualData {
  title?: string;
  nodes: RelationshipNode[];
  edges: RelationshipEdge[];
  premises?: string[];
}

export interface BudgetSegment {
  label: string;
  amountLabel: string;
  value?: number;
  percent?: number;
  color: string;
  isUnknown?: boolean;
}

export interface BudgetVisualData {
  totalLabel: string;
  totalValue: number;
  unit?: string;
  segments: BudgetSegment[];
  note?: string;
}

export interface RatioVisualData {
  variant: 'ratio' | 'work-rate' | 'probability' | 'number-line';
  title?: string;
  groups: Array<{ label: string; count: number; color: string; unknown?: boolean; rateLabel?: string }>;
  note?: string;
}

export interface BarChartVisualData {
  title?: string;
  xLabel?: string;
  yLabel?: string;
  seriesLabel?: string;
  points: Array<{ label: string; value: number; highlight?: boolean; note?: string }>;
  table?: { headers: string[]; rows: Array<Array<string | number>> };
  chartKind?: 'bar' | 'line';
}

export interface ConversationMessage {
  speaker: string;
  role: 'presenter' | 'audience' | 'teammate' | 'mentor' | 'sender' | 'recipient';
  text: string;
}

export interface ConversationVisualData {
  setting: 'classroom' | 'meeting' | 'email' | 'review' | 'workshop';
  contextLabel: string;
  participants: Array<{ name: string; role: string }>;
  messages: ConversationMessage[];
}

export interface TeamMemberCard {
  name: string;
  role: string;
  workloadPct: number;
  task: string;
  status: 'on-track' | 'blocked' | 'overloaded' | 'available' | 'pending';
  dependsOn?: string;
}

export interface TeamBoardVisualData {
  title?: string;
  deadlineLabel?: string;
  members?: TeamMemberCard[];
  tradeOffs?: Array<{ label: string; impact: string; risk: 'low' | 'medium' | 'high' }>;
}

export interface TimelineItem {
  label: string;
  window: string;
  priority?: 'critical' | 'high' | 'medium' | 'low';
  durationHours?: number;
  dependency?: string;
  startPct?: number;
  spanPct?: number;
}

export interface TimelineVisualData {
  title?: string;
  horizonLabel: string;
  items: TimelineItem[];
}

export interface DatabaseTableVisualData {
  tables: Array<{
    name: string;
    columns: string[];
    rows: Array<Array<string | number | null>>;
  }>;
  querySnippet?: string;
  stages?: string[];
  note?: string;
}

export interface RobotGridVisualData {
  cols?: number;
  rows?: number;
  start?: { x: number; y: number; dir: 'N' | 'E' | 'S' | 'W' };
  batteries?: Array<{ x: number; y: number }>;
  obstacles?: Array<{ x: number; y: number }>;
  codeSnippet?: string;
  label?: string;
}

export type AnyVisualizationData =
  | OrderingVisualData
  | SequenceVisualData
  | DirectionGridVisualData
  | RelationshipVisualData
  | BudgetVisualData
  | RatioVisualData
  | BarChartVisualData
  | ConversationVisualData
  | TeamBoardVisualData
  | TimelineVisualData
  | DatabaseTableVisualData
  | RobotGridVisualData;
