import { useState, useEffect, useRef } from "react";
import { ChecklistCard } from "./components/ChecklistCard";
import { ChecklistDetail, ChecklistItem } from "./components/ChecklistDetail";
import { FloatingAddButton } from "./components/FloatingAddButton";
import { AddChecklistDialog } from "./components/AddChecklistDialog";
import { EditChecklistDialog } from "./components/EditChecklistDialog";
import { DeleteChecklistDialog } from "./components/DeleteChecklistDialog";
import { EmptyState } from "./components/EmptyState";
import { InfoSection } from "./components/InfoSection";
import { Toaster, toast } from "sonner";
import { UndoToast } from "./components/UndoToast";
import { isAssessmentMode } from "./utils/assessmentMode";
import { motion } from "motion/react";
import checklyLogo from "figma:asset/ca4b8c87a15e5029d7951692e1d010903313ef92.png";

interface Checklist {
  id: string;
  title: string;
  color: string;
  items: ChecklistItem[];
}

const STORAGE_KEY = "checkly-checklists";

function App() {
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [selectedChecklistId, setSelectedChecklistId] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingChecklistId, setEditingChecklistId] = useState<string | null>(null);
  const [deletingChecklistId, setDeletingChecklistId] = useState<string | null>(null);

  const assessmentMode = isAssessmentMode();

  // In-memory snapshot of the single undoable task deletion. Only one deleted
  // task is ever undoable at a time; a new task deletion finalizes any prior one.
  const pendingItemDeletionRef = useRef<{
    checklistId: string;
    item: ChecklistItem;
    index: number;
    toastId: string | number;
  } | null>(null);

  const selectedChecklist = checklists.find((c) => c.id === selectedChecklistId);
  const editingChecklist = checklists.find((c) => c.id === editingChecklistId);
  const deletingChecklist = checklists.find((c) => c.id === deletingChecklistId);

  // Load checklists from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setChecklists(JSON.parse(stored));
      } catch (error) {
        console.error("Error loading checklists:", error);
      }
    }
  }, []);

  // Save checklists to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(checklists));
  }, [checklists]);

  const handleAddChecklist = (title: string, color: string) => {
    const newChecklist: Checklist = {
      id: `checklist-${Date.now()}`,
      title,
      color,
      items: [],
    };
    setChecklists([...checklists, newChecklist]);
  };

  const updateChecklist = (checklistId: string, updatedChecklist: Checklist) => {
    setChecklists(
      checklists.map((c) => (c.id === checklistId ? updatedChecklist : c))
    );
  };

  const handleToggleItem = (itemId: string) => {
    if (!selectedChecklistId) return;

    const checklist = checklists.find((c) => c.id === selectedChecklistId);
    if (!checklist) return;

    const updatedChecklist = {
      ...checklist,
      items: checklist.items.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    };

    updateChecklist(selectedChecklistId, updatedChecklist);
  };

  const handleAddItem = (text: string) => {
    if (!selectedChecklistId) return;

    const checklist = checklists.find((c) => c.id === selectedChecklistId);
    if (!checklist) return;

    const updatedChecklist = {
      ...checklist,
      items: [
        ...checklist.items,
        {
          id: `${checklist.id}-${Date.now()}`,
          text,
          completed: false,
        },
      ],
    };

    updateChecklist(selectedChecklistId, updatedChecklist);
  };

  const handleDeleteItem = (itemId: string) => {
    if (!selectedChecklistId) return;

    const checklist = checklists.find((c) => c.id === selectedChecklistId);
    if (!checklist) return;

    const index = checklist.items.findIndex((item) => item.id === itemId);
    const removedItem = index >= 0 ? checklist.items[index] : null;

    const updatedChecklist = {
      ...checklist,
      items: checklist.items.filter((item) => item.id !== itemId),
    };

    updateChecklist(selectedChecklistId, updatedChecklist);

    if (!assessmentMode || !removedItem) return;

    // A second task deletion finalizes the first: only one is ever undoable.
    finalizePendingItemDeletion();

    const toastId = toast.custom(
      (id) => (
        <UndoToast
          onUndo={handleUndoItemDeletion}
          onExpire={() => {
            if (pendingItemDeletionRef.current?.toastId === id) {
              pendingItemDeletionRef.current = null;
            }
          }}
          onDismiss={() => toast.dismiss(id)}
        />
      ),
      { duration: Infinity, dismissible: false }
    );

    pendingItemDeletionRef.current = {
      checklistId: selectedChecklistId,
      item: JSON.parse(JSON.stringify(removedItem)) as ChecklistItem,
      index,
      toastId,
    };
  };

  const handleEditItem = (itemId: string, newText: string) => {
    if (!selectedChecklistId) return;

    const checklist = checklists.find((c) => c.id === selectedChecklistId);
    if (!checklist) return;

    const updatedChecklist = {
      ...checklist,
      items: checklist.items.map((item) =>
        item.id === itemId ? { ...item, text: newText } : item
      ),
    };

    updateChecklist(selectedChecklistId, updatedChecklist);
  };

  const handleEditChecklist = (newTitle: string) => {
    if (!editingChecklistId) return;

    const checklist = checklists.find((c) => c.id === editingChecklistId);
    if (!checklist) return;

    const updatedChecklist = {
      ...checklist,
      title: newTitle,
    };

    updateChecklist(editingChecklistId, updatedChecklist);
    setEditingChecklistId(null);
  };

  const finalizePendingItemDeletion = () => {
    const pending = pendingItemDeletionRef.current;
    if (!pending) return;
    pendingItemDeletionRef.current = null;
    toast.dismiss(pending.toastId);
  };

  const handleUndoItemDeletion = () => {
    const pending = pendingItemDeletionRef.current;
    if (!pending) return;
    pendingItemDeletionRef.current = null;

    setChecklists((prev) =>
      prev.map((c) => {
        if (c.id !== pending.checklistId) return c;
        const items = [...c.items];
        const insertAt = Math.min(pending.index, items.length);
        items.splice(insertAt, 0, pending.item);
        return { ...c, items };
      })
    );
  };

  const handleDeleteChecklist = () => {
    if (!deletingChecklistId) return;
    setChecklists(checklists.filter((c) => c.id !== deletingChecklistId));
    setDeletingChecklistId(null);
  };

  // Show checklist detail view
  if (selectedChecklist) {
    return (
      <>
        <ChecklistDetail
          title={selectedChecklist.title}
          color={selectedChecklist.color}
          items={selectedChecklist.items}
          onBack={() => setSelectedChecklistId(null)}
          onToggleItem={handleToggleItem}
          onAddItem={handleAddItem}
          onDeleteItem={handleDeleteItem}
          onEditItem={handleEditItem}
          onEdit={() => setEditingChecklistId(selectedChecklist.id)}
        />
        <EditChecklistDialog
          isOpen={editingChecklistId !== null}
          onClose={() => setEditingChecklistId(null)}
          onSave={handleEditChecklist}
          currentTitle={editingChecklist?.title || ""}
          existingTitles={checklists.map((c) => c.title)}
        />
        {assessmentMode && <Toaster />}
      </>
    );
  }

  // Show main dashboard
  return (
    <div className="min-h-screen bg-[var(--checkly-gray-50)]">
      {/* Header */}
      <div className="bg-white border-b border-[var(--checkly-gray-200)]">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <img src={checklyLogo} alt="TF ToDo" className="h-10 w-auto" />
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-[var(--checkly-gray-900)] mb-1">
                  TF ToDo
                </h1>
                <p className="text-[var(--checkly-gray-600)]">
                  Organize your tasks with clarity and precision
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div
        className="max-w-7xl mx-auto px-4 py-8"
        style={assessmentMode ? { overflowX: "clip" } : undefined}
      >
        {checklists.length === 0 ? (
          <EmptyState onCreateClick={() => setIsAddDialogOpen(true)} />
        ) : (
          <>
            {/* Info Section with Tips and CTA */}
            <InfoSection onCreateClick={() => setIsAddDialogOpen(true)} />

            {/* Checklists Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <h2 className="text-[var(--checkly-gray-900)] mb-4">
                My Checklists
              </h2>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
              {checklists.map((checklist, index) => {
                const completedCount = checklist.items.filter(
                  (item) => item.completed
                ).length;
                return (
                  <motion.div
                    key={checklist.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ChecklistCard
                      id={checklist.id}
                      title={checklist.title}
                      itemCount={checklist.items.length}
                      completedCount={completedCount}
                      color={checklist.color}
                      onClick={() => setSelectedChecklistId(checklist.id)}
                      onEdit={() => setEditingChecklistId(checklist.id)}
                      onDelete={() => setDeletingChecklistId(checklist.id)}
                    />
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <FloatingAddButton onClick={() => setIsAddDialogOpen(true)} />
      <AddChecklistDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddChecklist}
        existingTitles={checklists.map((c) => c.title)}
      />
      <EditChecklistDialog
        isOpen={editingChecklistId !== null}
        onClose={() => setEditingChecklistId(null)}
        onSave={handleEditChecklist}
        currentTitle={editingChecklist?.title || ""}
        existingTitles={checklists.map((c) => c.title)}
      />
      <DeleteChecklistDialog
        isOpen={deletingChecklistId !== null}
        onClose={() => setDeletingChecklistId(null)}
        onConfirm={handleDeleteChecklist}
        checklistTitle={deletingChecklist?.title || ""}
      />
      {assessmentMode && <Toaster />}
    </div>
  );
}

export default App;
