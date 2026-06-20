import type { OrderStatus } from "@prisma/client";

export const WORKFLOW_STAGES = [
  "BRIEF_CONFIRMED",
  "PAYMENT_ESCROW",
  "CONCEPT_SKETCH",
  "DRAFT_LINEART",
  "FINAL_DELIVERY",
  "CLIENT_REVIEW",
  "PAYMENT_RELEASED",
] as const;

export type WorkflowStage = (typeof WORKFLOW_STAGES)[number];

type WorkflowInput = {
  status: OrderStatus | string;
  escrowStatus?: string;
  milestones?: { stage: string; status: string }[];
  deliveryStatus?: string;
};

export function getCurrentWorkflowStage(order: WorkflowInput): WorkflowStage {
  const milestones = order.milestones ?? [];
  const concept = milestones.find((m) => m.stage === "CONCEPT");
  const draft = milestones.find((m) => m.stage === "DRAFT");
  const final = milestones.find((m) => m.stage === "FINAL");

  if (order.status === "COMPLETED" || order.escrowStatus === "RELEASED") {
    return "PAYMENT_RELEASED";
  }
  if (
    order.status === "REVIEW_PERIOD" ||
    order.deliveryStatus === "DELIVERED" ||
    order.status === "AWAITING_DELIVERY"
  ) {
    return "CLIENT_REVIEW";
  }
  if (final && ["IN_PROGRESS", "SUBMITTED", "REVISION_REQUESTED"].includes(final.status)) {
    return "FINAL_DELIVERY";
  }
  if (draft && ["IN_PROGRESS", "SUBMITTED", "REVISION_REQUESTED", "APPROVED"].includes(draft.status)) {
    if (draft.status === "APPROVED" && final?.status === "PENDING") {
      return "FINAL_DELIVERY";
    }
    return "DRAFT_LINEART";
  }
  if (concept && ["IN_PROGRESS", "SUBMITTED", "REVISION_REQUESTED", "APPROVED"].includes(concept.status)) {
    if (concept.status === "APPROVED") return "DRAFT_LINEART";
    return "CONCEPT_SKETCH";
  }
  if (order.escrowStatus) return "PAYMENT_ESCROW";
  if (order.status !== "PENDING") return "BRIEF_CONFIRMED";
  return "BRIEF_CONFIRMED";
}

export function getWorkflowProgress(order: WorkflowInput): {
  currentStage: WorkflowStage;
  completedStages: WorkflowStage[];
  activeIndex: number;
} {
  const currentStage = getCurrentWorkflowStage(order);
  const activeIndex = WORKFLOW_STAGES.indexOf(currentStage);
  const completedStages = WORKFLOW_STAGES.slice(0, activeIndex);
  return { currentStage, completedStages, activeIndex };
}
