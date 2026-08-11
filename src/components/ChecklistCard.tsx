import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { motion } from "motion/react";
import { CheckSquare, Circle, Edit2, Trash2 } from "lucide-react";
import { isAssessmentMode } from "../utils/assessmentMode";

const MOBILE_BREAKPOINT = 480;

interface ChecklistCardProps {
  id: string;
  title: string;
  itemCount: number;
  completedCount: number;
  color: string;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ChecklistCard({
  id,
  title,
  itemCount,
  completedCount,
  color,
  onClick,
  onEdit,
  onDelete,
}: ChecklistCardProps) {
  const assessment = isAssessmentMode();
  const percentage = itemCount > 0 ? (completedCount / itemCount) * 100 : 0;
  const isComplete = itemCount > 0 && percentage === 100;

  const roundedPercentage = Math.round(percentage);
  const percentLabelStyle =
    assessment && roundedPercentage >= 40 && roundedPercentage < 100
      ? { transform: "translateX(2.5rem)" }
      : undefined;

  // On narrow (mobile) viewports the card is forced to a min-width wider than
  // the screen. The content wrapper in App.tsx clips horizontal overflow, so
  // no horizontal scrollbar appears: each card's right-edge controls
  // (edit/delete, progress %) are cut off past the viewport and unreachable.
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    if (!assessment) return;

    const update = () => setIsNarrow(window.innerWidth <= MOBILE_BREAKPOINT);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [assessment]);

  const cardStyle: React.CSSProperties | undefined =
    assessment && isNarrow ? { minWidth: "32rem" } : undefined;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="p-6 cursor-pointer hover:shadow-lg transition-shadow duration-200 border border-[var(--checkly-gray-200)] bg-white relative"
        style={cardStyle}
        onClick={onClick}
        {...({ cardName: title } as any)}
      >
        {/* Edit and Delete Buttons - always visible */}
        <div
          className="absolute top-4 right-4 flex gap-1 z-10"
          {...({ cardName: title } as any)}
        >
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 bg-white shadow-sm border border-gray-200 hover:bg-blue-50 hover:text-[var(--checkly-accent)] hover:border-[var(--checkly-accent)]"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            aria-label="Edit checklist"
            {...({ cardName: title } as any)}
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 bg-white shadow-sm border border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-600"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label="Delete checklist"
            {...({ cardName: title } as any)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-start justify-between mb-4" {...({ cardName: title } as any)}>
          <div className="flex items-center gap-3" {...({ cardName: title } as any)}>
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: color }}
              {...({ cardName: title } as any)}

            >
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <div className="pr-20" {...({ cardName: title } as any)}>
                {/* overflowWrap inline: index.css is precompiled, break-words isn't in it */}
                <h3 className="text-[var(--checkly-gray-900)]" style={{ overflowWrap: "anywhere" }} {...({ cardName: title } as any)}>{title}</h3>
              <p className="text-[var(--checkly-gray-600)] mt-1" aria-label={`${completedCount} of ${itemCount} complete`} {...({ cardName: title } as any)}>
                {completedCount} of {itemCount} complete
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2" {...({ cardName: title } as any)}>
          <div className="flex justify-between items-center" {...({ cardName: title } as any)}>
            <span className="text-[var(--checkly-gray-600)]" {...({ cardName: title } as any)}>Progress</span>
            <span
              className={isComplete ? "text-green-600" : "text-[var(--checkly-accent)]"}
              style={percentLabelStyle}
              {...({ cardName: title } as any)}
              aria-label={`${Math.round(percentage)}%`}
            >
              {Math.round(percentage)}%
            </span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200" {...({ cardName: title } as any)}>
            <motion.div
              className={`h-full transition-all duration-500 ${
                isComplete ? "bg-green-500" : "bg-[var(--checkly-accent)]"
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              {...({ cardName: title } as any)}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 text-[var(--checkly-gray-600)]" {...({ cardName: title } as any)}>
          <Circle className="w-4 h-4" />
          <span aria-label={`${itemCount} tasks`} {...({ cardName: title } as any)}>{itemCount} tasks</span>
        </div>
      </Card>
    </motion.div>
  );
}
