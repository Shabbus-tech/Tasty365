/** Placeholder art until real food photography exists. */
export function RecipeArt({ emoji, title, className = "" }: { emoji: string; title: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`${title} (photo coming soon)`}
      className={`flex items-center justify-center bg-gradient-to-br from-secondary-soft to-surface-muted ${className}`}
    >
      <span aria-hidden className="text-[clamp(2.5rem,8vw,4.5rem)] drop-shadow-sm">
        {emoji}
      </span>
    </div>
  );
}
