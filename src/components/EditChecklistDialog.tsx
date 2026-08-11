import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface EditChecklistDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newTitle: string) => void;
  currentTitle: string;
  existingTitles?: string[]; // used to prevent similar names
}

const isValidTitle = (t: string) => {
  const matches = t.match(/[A-Za-z]/g);
  return (matches?.length ?? 0) >= 3;
};

export function EditChecklistDialog({
  isOpen,
  onClose,
  onSave,
  currentTitle,
  existingTitles = [],
}: EditChecklistDialogProps) {
  const [title, setTitle] = useState(currentTitle);

  useEffect(() => {
    if (isOpen) {
      setTitle(currentTitle);
    }
  }, [isOpen, currentTitle]);

  const valid = isValidTitle(title);

  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const isDuplicate =
    title.trim().length > 0 &&
    existingTitles
      .filter((t) => normalize(t) !== normalize(currentTitle))
      .some((t) => normalize(t) === normalize(title));

  const handleSave = () => {
    if (valid && !isDuplicate) {
      onSave(title.trim());
      onClose();
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
      setTitle(currentTitle);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Checklist</DialogTitle>
          <DialogDescription>
            Update the name of your checklist.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Checklist Name</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter checklist name"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSave();
                }
              }}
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
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} aria-label="Cancel">
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!valid || isDuplicate}
            className="text-white"
            style={{ backgroundColor: "var(--checkly-accent)" }}
            aria-label="Save Changes"
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}