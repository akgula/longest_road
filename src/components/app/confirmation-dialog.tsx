"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";

export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  pendingLabel,
  pending,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionLabel: string;
  pendingLabel: string;
  pending: boolean;
  onConfirm: () => void;
  children?: React.ReactNode;
}) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next);
      }}
    >
      <AlertDialogContent className="gap-5 p-5 text-center">
        <div className="flex flex-col gap-2">
          <AlertDialogTitle className="text-lg font-semibold">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </div>
        {children}
        <div className="flex flex-col gap-2">
          <Button
            disabled={pending}
            onClick={onConfirm}
            className="h-11 w-full text-base"
          >
            {pending ? pendingLabel : actionLabel}
          </Button>
          <AlertDialogCancel
            disabled={pending}
            className="h-11 w-full text-base"
          >
            Cancel
          </AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
