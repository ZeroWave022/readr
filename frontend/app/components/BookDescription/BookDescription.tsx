import { ScrollArea } from "~/components/ui/ScrollArea";
interface BookDescriptionProps {
  description?: string | null;
}

function BookDescription({ description }: BookDescriptionProps) {
  const text = description ?? "No description available";

  return (
    <ScrollArea className="h-48 rounded-md border p-4 my-2">
      <p className="leading-relaxed">{text}</p>
    </ScrollArea>
  );
}

export { BookDescription };
