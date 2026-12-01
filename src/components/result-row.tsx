import { Loader2 } from "lucide-react";
import Zoom from "react-medium-image-zoom";
import { FeedbackButtons } from "@/components/feedback-buttons";
import { cn } from "@/lib/utils";

type Props = {
  imageUrl: string;
  hotdog?: boolean;
  error?: string;
  details: string;
  feedback?: { id: string; initial: boolean | null };
};

export function ResultRow({ imageUrl, hotdog, error, details, feedback }: Props) {
  return (
    <li className="flex items-center gap-3 p-3 sm:gap-4">
      {/* Click to zoom: the thumbnail animates up to fill the screen. */}
      <Zoom a11yNameButtonZoom="Expand image" a11yNameButtonUnzoom="Close image">
        {/* eslint-disable-next-line @next/next/no-img-element -- object URLs and signed storage URLs */}
        <img src={imageUrl} alt="" className="size-16 shrink-0 rounded-md bg-muted object-cover sm:size-20" />
      </Zoom>
      <div className="min-w-0 flex-1">
        {hotdog !== undefined ? (
          <div className={cn("text-xl font-semibold sm:text-2xl", hotdog && "text-emerald-600 dark:text-emerald-400")}>
            {hotdog ? "Hotdog" : "Not Hotdog"}
          </div>
        ) : error ? (
          <div className="text-sm font-medium text-destructive">{error}</div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Analysing…
          </div>
        )}
        <div className="truncate text-xs text-muted-foreground">{details}</div>
      </div>
      {feedback && <FeedbackButtons id={feedback.id} initial={feedback.initial} />}
    </li>
  );
}
