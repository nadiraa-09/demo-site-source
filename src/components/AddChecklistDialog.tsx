import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { isAssessmentMode } from "../utils/assessmentMode";

interface AddChecklistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (title: string, color: string) => void;
  existingTitles?: string[]; // used to prevent similar names
}

const colorOptions = [
  { name: "Blue", value: "#1E88E5" },
  { name: "Purple", value: "#9C27B0" },
  { name: "Green", value: "#43A047" },
  { name: "Orange", value: "#FB8C00" },
  { name: "Red", value: "#E53935" },
  { name: "Teal", value: "#00897B" },
];

const isValidTitle = (t: string) => {
  const matches = t.match(/[A-Za-z]/g);
  const minLength = isAssessmentMode() ? 2 : 3;
  return (matches?.length ?? 0) >= minLength;
};

export function AddChecklistDialog({
  open,
  onOpenChange,
  onAdd,
  existingTitles = [],
}: AddChecklistDialogProps) {
  const [title, setTitle] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorOptions[0].value);

  const valid = isValidTitle(title);

  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const isDuplicate = title.trim().length > 0 && existingTitles.some((t) => normalize(t) === normalize(title));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (valid && !isDuplicate) {
      onAdd(title.trim(), selectedColor);
      setTitle("");
      setSelectedColor(colorOptions[0].value);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Checklist</DialogTitle>
            <DialogDescription>
              {isAssessmentMode()
                ? "Crete Another Checklist"
                : "Add a new checklist to organize your tasks"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Checklist Name</Label>
              <Input
                id="title"
                placeholder="e.g., Sprint Planning"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
              <p className={`${valid ? "text-[var(--checkly-gray-600)]" : "text-red-600"}`} style={{ fontSize: "10px" }}>
                At least three alphabetical characters (A–Z) are required.
              </p>
              {isDuplicate && (
                <p className="text-red-600" style={{ fontSize: "10px" }}>
                  A checklist with a similar name already exists.
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label>Color</Label>
              <div className="grid grid-cols-6 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    className={`w-10 h-10 rounded-lg transition-transform hover:scale-110 ${
                      selectedColor === color.value
                        ? "ring-2 ring-offset-2 ring-[var(--checkly-accent)]"
                        : ""
                    }`}
                    style={{ backgroundColor: color.value }}
                    onClick={() => setSelectedColor(color.value)}
                    aria-label={color.name}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              aria-label="Cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              style={{ backgroundColor: "var(--checkly-accent)" }}
              className="text-white hover:opacity-90"
              aria-label="Create Checklist"
              disabled={!valid || isDuplicate}
            >
              Create Checklist
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
