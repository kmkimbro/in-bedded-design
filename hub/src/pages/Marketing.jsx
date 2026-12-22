import { Flex } from "@radix-ui/themes";
import { SpeakerLoudIcon } from "@radix-ui/react-icons";
import { EmptyState } from "../components/organisms.jsx";
import { PageHeader } from "../components/shared.jsx";

/** A placeholder for the marketing skill, which will live here once it's connected. */
export function Marketing() {
  return (
    <Flex direction="column" gap="5">
      <PageHeader title="Marketing" icon={<SpeakerLoudIcon />}>Marketing work, from its own skill.</PageHeader>
      <EmptyState level="h2" icon={<SpeakerLoudIcon />} title="Coming soon" why="The marketing skill isn't connected to Canopy yet. Its work will show up here when it is." />
    </Flex>
  );
}
