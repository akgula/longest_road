"use client";

import { CheckIcon, CopyIcon, LinkIcon, Share2Icon } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";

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
  placeholder,
  copiedMessage,
  share,
}: {
  link: string | null;
  placeholder?: React.ReactNode;
  copiedMessage: string;
  share?: ShareDetails;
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
        {link === null ? (
          placeholder
        ) : (
          <>
            <LinkIcon className="size-4 shrink-0" />
            <span className="truncate select-all">{withoutScheme(link)}</span>
          </>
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
      {share && canShare && (
        <Button
          variant="outline"
          className="h-11 text-base"
          disabled={link === null}
          onClick={() => void openShareSheet()}
        >
          <Share2Icon />
          Share…
        </Button>
      )}
    </div>
  );
}
