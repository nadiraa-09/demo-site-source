import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import {
  Plus,
  Target,
  TrendingUp,
  CheckCircle2,
  Sparkles
} from "lucide-react";

interface InfoSectionProps {
  onCreateClick: () => void;
}

export function InfoSection({ onCreateClick }: InfoSectionProps) {
  const tips = [
    {
      icon: Target,
      title: "Set Clear Goals",
      description: "Break down big projects into manageable tasks",
      color: "#1E88E5",
    },
    {
      icon: TrendingUp,
      title: "Track Progress",
      description: "Visualize completion rates and stay motivated",
      color: "#43A047",
    },
    {
      icon: CheckCircle2,
      title: "Stay Organized",
      description: "Keep all your tasks in one accessible place",
      color: "#9C27B0",
    },
  ];

  return (
    <div className="mb-12">
      {/* Tips Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {tips.map((tip, index) => (
          <motion.div
            key={tip.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.1 }}
          >
            <Card className="p-6 border border-[var(--checkly-gray-200)] bg-white hover:shadow-md transition-shadow duration-200" {...({ cardName: tip.title } as any)}>
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: tip.color + "20" }}
                  {...({ cardName: tip.title } as any)}
                >
                  <tip.icon
                    className="w-6 h-6"
                    aria-label="icon"
                    style={{ color: tip.color }}
                  />
                </div>
                <div>
                    <h4 className="text-[var(--checkly-gray-900)] mb-2" {...({ cardName: tip.title } as any)}>
                    {tip.title}
                  </h4>
                  <p className="text-[var(--checkly-gray-600)]" {...({ cardName: tip.title } as any)}>
                    {tip.description}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* CTA Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card
          className="p-8 border-2 border-dashed border-[var(--checkly-gray-300)] bg-gradient-to-br from-white to-[var(--checkly-gray-50)] hover:border-[var(--checkly-accent)] transition-all duration-200"
          {...({ cardName: "Create Another Checklist" } as any)}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: "var(--checkly-accent-light)" }}
              >
                <Sparkles
                  className="w-7 h-7"
                  style={{ color: "var(--checkly-accent)" }}
                />
              </div>
              <div>
                <h3 className="text-[var(--checkly-gray-900)] mb-1" {...({ cardName: "Create Another Checklist" } as any)}>
                  Create Another Checklist
                </h3>
                <p className="text-[var(--checkly-gray-600)]">
                  Keep your productivity going — add more lists to stay organized
                </p>
              </div>
            </div>
            <Button
              onClick={onCreateClick}
              size="lg"
              className="text-white hover:opacity-90 shadow-md flex-shrink-0"
              style={{ backgroundColor: "var(--checkly-accent)" }}
              {...({ cardName: "Create Another Checklist" } as any)}
            >
              <Plus className="w-5 h-5 mr-2" />
              New Checklist
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
