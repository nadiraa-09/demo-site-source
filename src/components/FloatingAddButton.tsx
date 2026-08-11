import { Plus } from "lucide-react";
import { motion } from "motion/react";

interface FloatingAddButtonProps {
  onClick: () => void;
}

export function FloatingAddButton({ onClick }: FloatingAddButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="fixed right-8 w-14 h-14 rounded-full shadow-lg flex items-center justify-center z-50 hover:shadow-xl transition-shadow duration-200"
      style={{
        backgroundColor: "var(--checkly-accent)",
        bottom: "calc(var(--spacing) * 20)",
      }}
      onClick={onClick}
    >
      <Plus className="w-6 h-6 text-white" />
    </motion.button>
  );
}
