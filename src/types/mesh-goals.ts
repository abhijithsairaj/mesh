// MESH STRATEGIC GOALS & OKR TYPES
// Gauzy-inspired Objectives and Key Results for plant and executive governance

export type GoalCategory =
  | "quality_compliance"
  | "operational_excellence"
  | "financial_margin"
  | "esg_safety";

export type GoalStatus = "on_track" | "at_risk" | "exceeded";

export interface KeyResult {
  id: string;
  metricName: string;
  currentVal: number;
  targetVal: number;
  unit: string;
}

export interface GoalObjective {
  id: string;
  title: string;
  category: GoalCategory;
  ownerName: string;
  ownerBadgeId: string;
  targetQuarter: string;
  progressPct: number;
  keyResults: KeyResult[];
  status: GoalStatus;
  updatedAt: string;
}
