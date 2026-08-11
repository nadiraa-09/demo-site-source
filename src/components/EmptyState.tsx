import { motion } from "motion/react";
import { Button } from "./ui/button";
import { CheckSquare, Plus, ListTodo, Target, Briefcase } from "lucide-react";
import { Card } from "./ui/card";

interface EmptyStateProps {
  onCreateClick: () => void;
}

export function EmptyState({ onCreateClick }: EmptyStateProps) {
  const suggestions = [
    {
      icon: Briefcase,
      title: "Work Tasks",
      description: "Track your daily work items and projects",
      color: "#1E88E5",
    },
    {
      icon: Target,
      title: "Personal Goals",
      description: "Set and achieve your personal objectives",
      color: "#9C27B0",
    },
    {
      icon: ListTodo,
      title: "Shopping List",
      description: "Never forget what you need to buy",
      color: "#43A047",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        {/* Large Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="inline-flex items-center justify-center w-24 h-24 rounded-3xl mb-6"
          style={{ backgroundColor: "var(--checkly-accent-light)" }}
        >
          <CheckSquare
            className="w-12 h-12"
            style={{ color: "var(--checkly-accent)" }}
          />
        </motion.div>

        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-[var(--checkly-gray-900)] mb-3"
        >
          Create Your First Checklist
        </motion.h2>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-[var(--checkly-gray-600)] max-w-md mx-auto mb-8"
        >
          Stay organized and boost your productivity. Start by creating a checklist to track your tasks and goals.
        </motion.p>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            onClick={onCreateClick}
            size="lg"
            className="text-white hover:opacity-90 shadow-lg"
            style={{ backgroundColor: "var(--checkly-accent)" }}
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Your First Checklist
          </Button>
        </motion.div>
      </motion.div>

      {/* Suggestions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <h3 className="text-center text-[var(--checkly-gray-700)] mb-6">
          Popular Checklist Ideas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {suggestions.map((suggestion, index) => (
            <motion.div
              key={suggestion.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              <Card className="p-6 border border-[var(--checkly-gray-200)] hover:border-[var(--checkly-accent)] hover:shadow-md transition-all duration-200 cursor-pointer bg-white" {...({ cardName: suggestion.title } as any)}>
                <div className="flex flex-col items-center text-center">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                    style={{ backgroundColor: suggestion.color + "20" }}
                    {...({ cardName: suggestion.title } as any)}
                  >
                    <suggestion.icon
                      className="w-6 h-6"
                      style={{ color: suggestion.color }}
                    />
                  </div>
                    <h4 className="text-[var(--checkly-gray-900)] mb-2" {...({ cardName: suggestion.title } as any)}>
                    {suggestion.title}
                  </h4>
                  <p className="text-[var(--checkly-gray-600)]" {...({ cardName: suggestion.title } as any)}>
                    {suggestion.description}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Help Text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="text-center mt-12"
      >
        <p className="text-[var(--checkly-gray-600)]">
          Click the <span style={{ color: "var(--checkly-accent)" }}>+</span> button at any time to add a new checklist
        </p>
      </motion.div>
    </div>
  );
}
