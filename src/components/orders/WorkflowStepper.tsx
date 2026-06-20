"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { WORKFLOW_STAGES, getWorkflowProgress, type WorkflowStage } from "@/lib/workflow";
import { cn } from "@/lib/utils";

const STAGE_KEYS: Record<WorkflowStage, string> = {
  BRIEF_CONFIRMED: "briefConfirmed",
  PAYMENT_ESCROW: "paymentEscrow",
  CONCEPT_SKETCH: "conceptSketch",
  DRAFT_LINEART: "draftLineart",
  FINAL_DELIVERY: "finalDelivery",
  CLIENT_REVIEW: "clientReview",
  PAYMENT_RELEASED: "paymentReleased",
};

interface WorkflowStepperProps {
  status: string;
  escrowStatus?: string;
  milestones?: { stage: string; status: string }[];
  deliveryStatus?: string;
}

export function WorkflowStepper(props: WorkflowStepperProps) {
  const t = useTranslations("workflow");
  const { currentStage, activeIndex } = getWorkflowProgress(props);

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6">
      <h3 className="font-medium mb-6">{t("title")}</h3>
      <div className="relative">
        <div className="absolute left-0 right-0 top-5 h-0.5 bg-muted hidden sm:block" />
        <motion.div
          className="absolute left-0 top-5 h-0.5 bg-teal hidden sm:block"
          initial={{ width: 0 }}
          animate={{ width: `${(activeIndex / (WORKFLOW_STAGES.length - 1)) * 100}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-7 sm:gap-2">
          {WORKFLOW_STAGES.map((stage, i) => {
            const isComplete = i < activeIndex;
            const isCurrent = stage === currentStage;
            const key = STAGE_KEYS[stage];

            return (
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col items-center text-center"
              >
                <div
                  className={cn(
                    "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors",
                    isComplete && "border-teal bg-teal text-primary-foreground",
                    isCurrent && !isComplete && "border-teal bg-teal/10 text-teal",
                    !isComplete && !isCurrent && "border-muted bg-background text-muted-foreground"
                  )}
                >
                  {isComplete ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span className="text-xs font-medium">{i + 1}</span>
                  )}
                </div>
                <p
                  className={cn(
                    "mt-2 text-[10px] leading-tight sm:text-xs",
                    isCurrent ? "font-medium text-teal" : "text-muted-foreground"
                  )}
                >
                  {t(key)}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
