"use client";

import { useState } from "react";
import {
  Check,
  Globe,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Tag,
  X,
  Loader2,
} from "lucide-react";
import { extractPostTags } from "@/app/services/posts.service";

export const MAX_IDEA_TAGS = 12;

export function normalizeClientTag(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[#@]+/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface IdeaTagEditorProps {
  content?: string;
  visibility?: "public" | "private";
  onVisibilityChange?: (visibility: "public" | "private") => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  maxTags?: number;
  showVisibility?: boolean;
  showAutoExtract?: boolean;
  onResetToAuto?: () => void;
  resetting?: boolean;
  label?: string;
  disabled?: boolean;
  onUserEditedTags?: () => void;
}

export default function IdeaTagEditor({
  content = "",
  visibility = "public",
  onVisibilityChange,
  tags,
  onTagsChange,
  maxTags = MAX_IDEA_TAGS,
  showVisibility = true,
  showAutoExtract = true,
  onResetToAuto,
  resetting = false,
  label = "Idea Tags",
  disabled = false,
  onUserEditedTags,
}: IdeaTagEditorProps) {
  const [tagInput, setTagInput] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const handleAddTag = () => {
    const normalized = normalizeClientTag(tagInput);
    if (!normalized) return;

    if (tags.includes(normalized)) {
      setTagInput("");
      return;
    }

    if (tags.length >= maxTags) return;

    onUserEditedTags?.();
    onTagsChange([...tags, normalized]);
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onUserEditedTags?.();
    setEditingIndex(null);
    onTagsChange(tags.filter((t) => t !== tagToRemove));
  };

  const startEditingTag = (index: number, currentTag: string) => {
    if (disabled) return;
    setEditingIndex(index);
    setEditingValue(currentTag);
  };

  const commitEditedTag = (index: number) => {
    const normalized = normalizeClientTag(editingValue);
    setEditingIndex(null);
    setEditingValue("");

    if (!normalized) {
      // Empty edit deletes the tag cleanly
      onUserEditedTags?.();
      onTagsChange(tags.filter((_, i) => i !== index));
      return;
    }

    const updated = tags.map((t, i) => (i === index ? normalized : t));
    // Deduplicate while preserving order
    const deduped = Array.from(new Set(updated)).slice(0, maxTags);
    onUserEditedTags?.();
    onTagsChange(deduped);
  };

  const handleExtractTags = async () => {
    if (!content.trim() || extracting || disabled) return;

    try {
      setExtracting(true);
      const res = await extractPostTags(content.trim(), maxTags);
      const extracted: string[] = res?.data?.tags || [];
      if (extracted.length > 0) {
        const merged = Array.from(new Set([...extracted, ...tags])).slice(
          0,
          maxTags,
        );
        onTagsChange(merged);
      }
    } catch (error) {
      console.error("Failed to extract tags:", error);
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Visibility Selector */}
      {showVisibility && onVisibilityChange && (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Idea Visibility
            </span>
            <span className="text-[10px] text-zinc-400">
              {visibility === "private"
                ? "Tags stay private to you"
                : "Visible on Explore & Search"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onVisibilityChange("public")}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                visibility === "public"
                  ? "bg-black text-white shadow-sm"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:text-black"
              }`}
            >
              <Globe size={14} />
              Public
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onVisibilityChange("private")}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                visibility === "private"
                  ? "bg-black text-white shadow-sm"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:text-black"
              }`}
            >
              <Lock size={14} />
              Private
            </button>
          </div>
        </div>
      )}

      {/* Automatic + Editable Tags */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Tag size={13} className="text-zinc-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              {label} ({tags.length}/{maxTags})
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {onResetToAuto && (
              <button
                type="button"
                disabled={disabled || resetting}
                onClick={onResetToAuto}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-700 transition hover:border-black hover:text-black disabled:opacity-40"
              >
                {resetting ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : (
                  <RotateCcw size={11} />
                )}
                Auto-pick from ideas
              </button>
            )}

            {showAutoExtract && (
              <button
                type="button"
                disabled={disabled || extracting || !content.trim()}
                onClick={handleExtractTags}
                className="inline-flex items-center gap-1.5 rounded-lg bg-black px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {extracting ? (
                  <Loader2 size={11} className="animate-spin" />
                ) : (
                  <Sparkles size={11} />
                )}
                {extracting ? "Extracting..." : "Auto-Extract"}
              </button>
            )}
          </div>
        </div>

        {/* Tag chips (click to change, X to delete) */}
        {tags.length > 0 ? (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {tags.map((tag, idx) =>
              editingIndex === idx ? (
                <div
                  key={`${tag}-${idx}`}
                  className="inline-flex items-center gap-1 rounded-full border border-black bg-white px-2 py-0.5"
                >
                  <span className="text-[11px] font-semibold text-zinc-400">#</span>
                  <input
                    autoFocus
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commitEditedTag(idx);
                      } else if (e.key === "Escape") {
                        setEditingIndex(null);
                      }
                    }}
                    onBlur={() => commitEditedTag(idx)}
                    className="w-28 bg-transparent text-[11px] font-semibold text-zinc-900 outline-none"
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitEditedTag(idx);
                    }}
                    className="rounded-full p-0.5 text-zinc-700 hover:bg-zinc-100"
                    aria-label="Save tag edit"
                  >
                    <Check size={11} />
                  </button>
                </div>
              ) : (
                <span
                  key={`${tag}-${idx}`}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-800"
                >
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => startEditingTag(idx, tag)}
                    title="Click to edit tag"
                    className="inline-flex items-center gap-1 hover:text-black"
                  >
                    <span>#{tag}</span>
                    <Pencil size={9} className="text-zinc-400" />
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemoveTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                    className="ml-0.5 rounded-full p-0.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-black"
                  >
                    <X size={11} />
                  </button>
                </span>
              ),
            )}
          </div>
        ) : (
          <p className="mb-3 text-[11px] text-zinc-400">
            No tags yet. Enter tags manually below or extract them automatically.
          </p>
        )}

        {/* Add tag input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            disabled={disabled || tags.length >= maxTags}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder={
              tags.length >= maxTags
                ? `Maximum ${maxTags} tags reached`
                : "Type a tag (e.g. tech, design) and press Enter..."
            }
            className="h-9 flex-1 rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400 disabled:opacity-60"
          />
          <button
            type="button"
            disabled={
              disabled ||
              !normalizeClientTag(tagInput) ||
              tags.length >= maxTags
            }
            onClick={handleAddTag}
            className="flex h-9 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 transition hover:border-black hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={13} />
            Add
          </button>
        </div>

        <p className="mt-2 text-[10px] text-zinc-400">
          Click any tag to edit it, × to remove, or enter new tags above.
        </p>
      </div>
    </div>
  );
}
