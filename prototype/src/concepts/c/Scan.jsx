import { useEffect, useState } from "react";
import { Box, Button, Callout, Card, Flex, Heading, Progress, Spinner, Text } from "@radix-ui/themes";
import { CheckCircledIcon, ExclamationTriangleIcon, MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { EMAIL_PROVIDERS, GALLERY_PROVIDERS, LOOKBACK } from "./data.js";
import { NotInSystem } from "./NotInSystem.jsx";

const TICK = 120; // prototype pacing for the fake scan, not a UI duration
const EMAIL_TOTAL = 3128;
const GALLERY_TOTAL = 42;

/** The scan: progress with live counts per source (H-002). Variants: run, error (stops partway), none (found nobody). */
export function Scan({ variant, lookback, connections, total, emailTotal, galleryTotal, onReview, onRetry, onBackToConnect }) {
  const [pct, setPct] = useState(0);
  const stopAt = variant === "error" ? 58 : 100;

  useEffect(() => {
    if (pct >= stopAt) return;
    const t = setTimeout(() => setPct((p) => Math.min(stopAt, p + 3)), TICK);
    return () => clearTimeout(t);
  }, [pct, stopAt]);

  const emailOn = connections.email.status === "connected";
  const galleryOn = connections.gallery.status === "connected";
  const emailName = EMAIL_PROVIDERS.find((p) => p.value === connections.email.provider)?.label;
  const galleryName = GALLERY_PROVIDERS.find((p) => p.value === connections.gallery.provider)?.label;
  const lookbackLabel = LOOKBACK.find((l) => l.value === lookback)?.label.toLowerCase();

  const none = variant === "none";
  const emailPct = Math.min(100, pct);
  const galleryPct = Math.min(100, pct * 1.8);
  const emailFound = none ? 0 : Math.round((Math.min(emailPct, 100) / 100) * emailTotal);
  const galleryFound = none ? 0 : Math.round((Math.min(galleryPct, 100) / 100) * galleryTotal);
  const found = none ? 0 : Math.round((pct / 100) * total); // total comes from the test inbox picked in the prototype bar
  const done = pct >= 100;
  const failed = variant === "error" && pct >= stopAt;

  if (done && none) {
    // EMPTY-STATE: says why (nothing looked like a booking in the time chosen) and one next step (EMPTY-STATE-01, -02).
    return (
      <Flex direction="column" align="center" gap="3" py="8">
        <Text as="div" color="gray" aria-hidden>
          <MagnifyingGlassIcon />
        </Text>
        <Heading as="h1" size="4" align="center">
          We didn't find any clients
        </Heading>
        <Text size="2" color="gray" align="center">
          Nothing in your {emailOn ? emailName : ""}
          {emailOn && galleryOn ? " or " : ""}
          {galleryOn ? galleryName : ""} from the {lookbackLabel} looked like a booking or an inquiry. Looking further
          back, or connecting another place, may find them.
        </Text>
        <Button size="3" onClick={onBackToConnect}>
          Change where we look
        </Button>
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap="5">
      <Flex direction="column" gap="2">
        <Heading as="h1" size="6">
          {done ? `We found ${found} people` : failed ? "The search stopped" : "Looking for your clients…"}
        </Heading>
        <Text size="2" color="gray">
          {done
            ? "Next, check who they are and the jobs we guessed. Nothing is added until you say so."
            : failed
              ? `We searched part of the ${lookbackLabel} before the connection dropped.`
            : `Searching the ${lookbackLabel}. This usually takes under a minute. You can leave this screen; we'll keep looking.`}
        </Text>
      </Flex>

      {/* H-002: real progress with a count, not just a spinner. Radix Progress handles its own transition. */}
      <Flex direction="column" gap="2">
        <Progress value={pct} size="2" aria-label="Search progress" color={failed ? "red" : undefined} />
        <Text size="2" aria-live="polite">
          <Text weight="medium">{found}</Text> {found === 1 ? "person" : "people"} found so far
        </Text>
      </Flex>

      <Flex direction="column" gap="2">
        <Flex align="center" gap="2">
          <Heading as="h2" size="3">
            Where we're looking
          </Heading>
          {/* NOT IN SYSTEM: per-source scan status rows. Part of the connections candidate organism. */}
          <NotInSystem />
        </Flex>
        {emailOn && (
          <SourceRow
            name={emailName}
            status={failed ? "failed" : emailPct >= 100 ? "done" : "running"}
            detail={
              failed
                ? `Stopped after ${Math.round((emailPct / 100) * EMAIL_TOTAL).toLocaleString("en-GB")} emails`
                : emailPct >= 100
                  ? `Looked at ${EMAIL_TOTAL.toLocaleString("en-GB")} emails · ${emailFound} people`
                  : `Looked at ${Math.round((emailPct / 100) * EMAIL_TOTAL).toLocaleString("en-GB")} of ${EMAIL_TOTAL.toLocaleString("en-GB")} emails`
            }
          />
        )}
        {galleryOn && (
          <SourceRow
            name={galleryName}
            status={galleryPct >= 100 ? "done" : failed ? "failed" : "running"}
            detail={
              galleryPct >= 100
                ? `Looked at ${GALLERY_TOTAL} galleries · ${galleryFound} people`
                : `Looked at ${Math.round((galleryPct / 100) * GALLERY_TOTAL)} of ${GALLERY_TOTAL} galleries`
            }
          />
        )}
      </Flex>

      {failed && (
        // H-004 next to the action: what happened, that work is kept (H-012), how to fix.
        <Callout.Root color="red" role="alert">
          <Callout.Icon>
            <ExclamationTriangleIcon />
          </Callout.Icon>
          <Callout.Text>
            We lost the connection to {emailName} partway through. The {found} people we'd already found are kept. Try
            again to finish the search, or check the ones we found now.
          </Callout.Text>
        </Callout.Root>
      )}

      <Flex direction="column" gap="2">
        {done && (
          <Button size="3" onClick={() => onReview(found)}>
            Check the {found} people we found
          </Button>
        )}
        {failed && (
          <Flex gap="3" wrap="wrap">
            <Button size="3" onClick={onRetry}>
              Try again
            </Button>
            <Button size="3" variant="soft" color="gray" onClick={() => onReview(found)}>
              Check the {found} found so far
            </Button>
          </Flex>
        )}
        {!done && !failed && (
          <Box>
            <Button size="2" variant="soft" color="gray" onClick={() => onReview(found)} disabled={found === 0}>
              Stop and check the {found} found so far
            </Button>
          </Box>
        )}
      </Flex>
    </Flex>
  );
}

function SourceRow({ name, status, detail }) {
  return (
    <Card>
      <Flex align="center" gap="3">
        {status === "running" && <Spinner size="2" />}
        {status === "done" && (
          <Text as="div" color="green" aria-hidden>
            <CheckCircledIcon />
          </Text>
        )}
        {status === "failed" && (
          <Text as="div" color="red" aria-hidden>
            <ExclamationTriangleIcon />
          </Text>
        )}
        <Flex direction="column">
          <Text size="2" weight="medium">
            {name}
            <Text color="gray" weight="regular">
              {" "}
              · {status === "done" ? "Done" : status === "failed" ? "Stopped" : "Searching"}
            </Text>
          </Text>
          <Text size="1" color="gray">
            {detail}
          </Text>
        </Flex>
      </Flex>
    </Card>
  );
}
