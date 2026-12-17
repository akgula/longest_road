"use client";

import { CheckIcon, CopyIcon, LinkIcon, Share2Icon } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";

const COPIED_FOR_MS = 2000;

export interface ShareDetails {
  title: string;
  text: string;
}

function subscribeToNothing() {
  return () => undefined;
}

function useCanShare() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => typeof navigator.share === "function",
    () => false,
  );
}

function withoutScheme(link: string) {
  return link.replace(/^https?:\/\//, "");
}

export function CopyLink({
  link,
  error,
  copiedMessage,
  share,
}: {
  link: string | null;
  error?: string;
  copiedMessage: string;
  share?: ShareDetails | null;
}) {
  const [copied, setCopied] = useState(false);
  const canShare = useCanShare();

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_FOR_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    if (link === null) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success(copiedMessage);
    } catch {
      toast.error("Couldn't copy. Press and hold the link to copy it.");
    }
  }

  async function openShareSheet() {
    if (!share || link === null) return;
    try {
      await navigator.share({ ...share, url: link });
    } catch {
      return;
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-11 min-w-0 items-center gap-2 rounded-lg border bg-muted px-3 text-sm text-muted-foreground">
        <LinkIcon className="size-4 shrink-0" />
        {link !== null ? (
          <span className="truncate select-all">{withoutScheme(link)}</span>
        ) : error ? (
          <span className="truncate text-destructive">{error}</span>
        ) : (
          <Skeleton
            role="status"
            aria-label="Loading the link"
            className="h-4 flex-1 bg-foreground/10"
          />
        )}
      </div>
      <Button
        className="h-11 text-base"
        disabled={link === null}
        onClick={() => void copy()}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? "Copied" : "Copy link"}
      </Button>
      {share !== undefined && canShare && (
        <Button
          variant="outline"
          className="h-11 text-base"
          disabled={link === null || share === null}
          onClick={() => void openShareSheet()}
        >
          <Share2Icon />
          Share…
        </Button>
      )}
    </div>
  );
}
