import { Badge } from "@radix-ui/themes";

/** Small gray label for patterns that aren't in the design system yet (exploration only). */
export function NotInSystem() {
  return (
    <Badge color="gray" variant="soft" size="1">
      NOT IN SYSTEM
    </Badge>
  );
}
