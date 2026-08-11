import { useState } from "react";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { DeleteItemDialog } from "./DeleteItemDialog";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Plus, Trash2, Edit2 } from "lucide-react";

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

interface ChecklistDetailProps {
  title: string;
  color: string;
  items: ChecklistItem[];
  onBack: () => void;
  onToggleItem: (itemId: string) => void;
  onAddItem: (text: string) => void;
  onDeleteItem: (itemId: string) => void;
  onEditItem: (itemId: string, newText: string) => void;
  onEdit: () => void;
}

export function ChecklistDetail({
  title,
  color,
  items,
  onBack,
  onToggleItem,
  onAddItem,
  onDeleteItem,
  onEditItem,
  onEdit,
}: ChecklistDetailProps) {
  const [newItemText, setNewItemText] = useState("");
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingItemText, setEditingItemText] = useState("");
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);

  const isValidTaskText = (t: string) => {
    const matches = t.match(/[A-Za-z]/g);
    return (matches?.length ?? 0) >= 3;
  };

  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const isAddDuplicate =
    newItemText.trim().length > 0 &&
    items.some((i) => normalize(i.text) === normalize(newItemText));

  const currentEditingOriginal = items.find((i) => i.id === editingItemId)?.text || "";
  const isEditDuplicate =
    editingItemText.trim().length > 0 &&
    items
      .filter((i) => normalize(i.text) !== normalize(currentEditingOriginal))
      .some((i) => normalize(i.text) === normalize(editingItemText));

  const completedCount = items.filter((item) => item.completed).length;
  const percentage = items.length > 0 ? (completedCount / items.length) * 100 : 0;
  const isComplete = items.length > 0 && percentage === 100;

  const handleAddItem = () => {
    if (isValidTaskText(newItemText) && !isAddDuplicate) {
      onAddItem(newItemText.trim());
      setNewItemText("");
      setIsAddingItem(false);
    }
  };

  const handleStartEdit = (item: ChecklistItem) => {
    setEditingItemId(item.id);
    setEditingItemText(item.text);
  };

  const handleSaveEdit = () => {
    if (editingItemId && isValidTaskText(editingItemText) && !isEditDuplicate) {
      onEditItem(editingItemId, editingItemText.trim());
      setEditingItemId(null);
      setEditingItemText("");
    }
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setEditingItemText("");
  };

  const handleDeleteClick = (itemId: string) => {
    setDeletingItemId(itemId);
  };

  const handleConfirmDelete = () => {
    if (deletingItemId) {
      onDeleteItem(deletingItemId);
      setDeletingItemId(null);
    }
  };

  const deletingItem = items.find((item) => item.id === deletingItemId);

  return (
    <div className="min-h-screen bg-[var(--checkly-gray-50)] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-[var(--checkly-gray-200)] sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              aria-label="back"
              className="hover:bg-[var(--checkly-gray-100)]"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3 flex-1">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: color }}
              >
                <span className="text-white">✓</span>
              </div>
              <div className="flex-1">
                <h1 className="text-[var(--checkly-gray-900)]" style={{ overflowWrap: "anywhere" }}>{title}</h1>
                <p className="text-[var(--checkly-gray-600)]">
                  {completedCount} of {items.length} complete
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              className="hover:bg-blue-50 hover:text-[var(--checkly-accent)]"
              aria-label="Edit checklist name"
            >
              <Edit2 className="w-5 h-5" />
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[var(--checkly-gray-600)]">
                Overall Progress
              </span>
              <span
                className={isComplete ? "text-green-600" : "text-[var(--checkly-accent)]"}
                aria-label={`${Math.round(percentage)}%`}
              >
                {Math.round(percentage)}%
              </span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <motion.div
                className={`h-full transition-all duration-500 ${
                  isComplete ? "bg-green-500" : "bg-[var(--checkly-accent)]"
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <Card className="p-6 bg-white border border-[var(--checkly-gray-200)]">
          {/* Items List */}
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  layout
                  className="group flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--checkly-gray-50)] transition-colors duration-150"
                >
                  {editingItemId === item.id ? (
                    <>
                      <div className="w-5" />
                      <div className="flex-1 flex flex-col">
                        <Input
                          value={editingItemText}
                          onChange={(e) => setEditingItemText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveEdit();
                            if (e.key === "Escape") handleCancelEdit();
                          }}
                          autoFocus
                        />
                        <div className="mt-1 text-xs">
                          {!isValidTaskText(editingItemText) && (
                            <div className="text-red-600"  style={{ fontSize: "10px" }}>
                              At least three alphabetical characters (A–Z) are required.
                            </div>
                          )}
                          {isEditDuplicate && (
                            <div className="text-red-600"  style={{ fontSize: "10px" }}>
                              A task with a similar name already exists.
                            </div>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={handleSaveEdit}
                        disabled={!isValidTaskText(editingItemText) || isEditDuplicate}
                        style={{ backgroundColor: "var(--checkly-accent)" }}
                        className="text-white whitespace-normal shrink min-w-0 overflow-visible text-clip"
                        data-item-text={item.text}
                        aria-label="Save"
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancelEdit}
                        className="whitespace-normal shrink min-w-0 overflow-visible text-clip"
                        data-item-text={item.text}
                        aria-label="Cancel"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Checkbox
                        checked={item.completed}
                        onCheckedChange={() => onToggleItem(item.id)}
                        className="border-2 border-[var(--checkly-gray-300)] data-[state=checked]:bg-[var(--checkly-accent)] data-[state=checked]:border-[var(--checkly-accent)]"
                        data-item-text={item.text}
                      />
                      <span
                        className={`flex-1 transition-all duration-200 ${
                          item.completed
                            ? "line-through text-[var(--checkly-gray-400)]"
                            : "text-[var(--checkly-gray-900)]"
                        }`}
                        style={{ overflowWrap: "anywhere" }}
                        data-item-text={item.text}
                      >
                        {item.text}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleStartEdit(item)}
                        className="hover:bg-blue-50 hover:text-[var(--checkly-accent)]"
                        aria-label="Edit item"
                        data-item-text={item.text}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(item.id)}
                        className="hover:bg-red-50 hover:text-red-500"
                        aria-label="Delete item"
                        data-item-text={item.text}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {items.length === 0 && !isAddingItem && (
              <div className="text-center py-12 text-[var(--checkly-gray-600)]">
                <p>No items yet. Add your first task to get started!</p>
              </div>
            )}
          </div>

          {/* Add Item Input */}
          {isAddingItem ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex gap-2"
            >
              <div className="flex-1 flex flex-col">
                <Input
                  placeholder="Enter task name..."
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddItem();
                    if (e.key === "Escape") setIsAddingItem(false);
                  }}
                  autoFocus
                />
                <div className="mt-1 text-xs">
                  <div className={`${isValidTaskText(newItemText) ? "text-[var(--checkly-gray-600)]" : "text-red-600"}`}  style={{ fontSize: "10px" }}>
                    At least three alphabetical characters (A–Z) are required.
                  </div>
                  {isAddDuplicate && (
                    <div className="text-red-600"  style={{ fontSize: "10px" }}>
                      A task with a similar name already exists.
                    </div>
                  )}
                </div>
              </div>
              <Button
                onClick={handleAddItem}
                style={{ backgroundColor: "var(--checkly-accent)" }}
                className="text-white"
                aria-label="Add"
                disabled={!isValidTaskText(newItemText) || isAddDuplicate}
              >
                Add
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddingItem(false);
                  setNewItemText("");
                }}
                aria-label="Cancel"
              >
                Cancel
              </Button>
            </motion.div>
          ) : (
            <Button
              variant="outline"
              className="w-full mt-4 border-2 border-dashed border-[var(--checkly-gray-300)] hover:border-[var(--checkly-accent)] hover:bg-[var(--checkly-accent-light)]"
              onClick={() => setIsAddingItem(true)}
              {...({ cardName: title } as any)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          )}
        </Card>
      </div>

      <DeleteItemDialog
        isOpen={deletingItemId !== null}
        onClose={() => setDeletingItemId(null)}
        onConfirm={handleConfirmDelete}
        itemText={deletingItem?.text || ""}
      />
    </div>
  );
}
