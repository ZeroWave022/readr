import { useState } from "react";

import { Button } from "~/components/ui/Button";
import { cn } from "~/lib/utils";

const DESCRIPTION_PREVIEW_LENGTH = 650;

interface BookDescriptionProps {
  description?: string | null;
}

function BookDescription({ description }: BookDescriptionProps) {
  const [expanded, setExpanded] = useState(false);

  const text = description ?? "No description available";
  const isLong = text.length > DESCRIPTION_PREVIEW_LENGTH;

  return (
    <>
      <p
        className={cn("leading-relaxed", isLong && !expanded && "line-clamp-8")}
      >
        {text}
      </p>
      {isLong && (
        <Button
          type="button"
          variant="link"
          className="px-0 text-foreground/80 hover:text-foreground"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Read less" : "Read more"}
        </Button>
      )}
    </>
  );
}

export { BookDescription };
