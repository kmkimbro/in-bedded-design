import { useState } from "react";
import {
  AlertDialog,
  Badge,
  Box,
  Button,
  Callout,
  Card,
  Dialog,
  Flex,
  Heading,
  Select,
  Separator,
  Text,
} from "@radix-ui/themes";
import {
  ArrowLeftIcon,
  CheckCircledIcon,
  ChatBubbleIcon,
  CrossCircledIcon,
  EnvelopeClosedIcon,
  ExclamationTriangleIcon,
  ImageIcon,
  LockClosedIcon,
} from "@radix-ui/react-icons";
import { EMAIL_PROVIDERS, GALLERY_PROVIDERS, LOOKBACK, READS } from "./data.js";
import { NotInSystem } from "./NotInSystem.jsx";

const META = {
  email: { title: "Email", icon: EnvelopeClosedIcon, providers: EMAIL_PROVIDERS, service: { gmail: "Google", outlook: "Microsoft" } },
  gallery: {
    title: "Gallery tool",
    icon: ImageIcon,
    providers: GALLERY_PROVIDERS,
    service: { pixieset: "Pixieset", shootproof: "ShootProof" },
  },
};

const providerLabel = (kind, value) => META[kind].providers.find((p) => p.value === value)?.label;

/** Stage 5 (and stage 4 for this concept): connect where the clients already are. */
export function Connect({ connections, setConnections, role, lookback, setLookback, onScan, onBack, onManual, showToast }) {
  const [signIn, setSignIn] = useState(null); // kind being connected: the mock sign-in dialog

  const set = (kind, patch) => setConnections((c) => ({ ...c, [kind]: { ...c[kind], ...patch } }));
  const connectedCount = Object.values(connections).filter((c) => c.status === "connected").length;
  const anyConnecting = Object.values(connections).some((c) => c.status === "connecting");

  if (role === "member") {
    // EMPTY-STATE no access: say who can grant it (EMPTY-STATE-01, -02; states.md row 40). Greg's team is invented.
    return (
      <Flex direction="column" gap="4">
        <BackLink onBack={onBack} />
        <Flex direction="column" align="center" gap="3" py="8">
          <Text as="div" color="gray" aria-hidden>
            <LockClosedIcon />
          </Text>
          <Heading as="h1" size="4" align="center">
            Only Greg can connect tools
          </Heading>
          <Text size="2" color="gray" align="center">
            You're a team member on Greg Hollis Studio. Connecting email or a gallery tool reads the studio's client
            records, so only the account owner can turn it on.
          </Text>
          <Button size="3" onClick={() => showToast("Prototype: we'd send Greg a request to connect the studio's tools.", null)}>
            Ask Greg to connect
          </Button>
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap="5">
      <BackLink onBack={onBack} />

      <Flex direction="column" gap="2">
        <Heading as="h1" size="6">
          Where are your clients now?
        </Heading>
        <Text size="2" color="gray">
          Connect the places you already talk to clients. We'll look for people who booked or asked about a shoot, and
          guess their upcoming jobs. Nothing is saved until you check it.
        </Text>
      </Flex>

      {/* Trust, said before anything is connected. */}
      <Callout.Root color="gray" variant="surface">
        <Callout.Icon>
          <LockClosedIcon />
        </Callout.Icon>
        <Callout.Text>
          <Text weight="medium">Read-only.</Text> We never send, delete or change anything, and we never contact your
          clients. You can disconnect at any time, and clients you've added stay.
        </Callout.Text>
      </Callout.Root>

      <Flex direction="column" gap="3">
        <Flex align="center" gap="2">
          <Heading as="h2" size="3">
            Connections
          </Heading>
          {/* NOT IN SYSTEM: the connections list (card per tool with read scope and status). Candidate organism. */}
          <NotInSystem />
        </Flex>

        <ConnectionCard
          kind="email"
          conn={connections.email}
          onProvider={(v) => set("email", { provider: v, status: "idle" })}
          onConnect={() => {
            set("email", { status: "connecting" });
            setSignIn("email");
          }}
          onCancel={() => set("email", { status: "idle" })}
          onDisconnect={() => {
            set("email", { status: "idle" });
            showToast(`Disconnected ${providerLabel("email", connections.email.provider)}. We've stopped reading your email.`, () =>
              set("email", { status: "connected" }),
            );
          }}
        />
        <ConnectionCard
          kind="gallery"
          conn={connections.gallery}
          onProvider={(v) => set("gallery", { provider: v, status: "idle" })}
          onConnect={() => {
            set("gallery", { status: "connecting" });
            setSignIn("gallery");
          }}
          onCancel={() => set("gallery", { status: "idle" })}
          onDisconnect={() => {
            set("gallery", { status: "idle" });
            showToast(`Disconnected ${providerLabel("gallery", connections.gallery.provider)}.`, () =>
              set("gallery", { status: "connected" }),
            );
          }}
        />

        {/* Unsupported source: says so, no dead button (states.md row 41, H-004, H-008). */}
        <Card variant="surface">
          <Flex gap="3" align="start">
            <Text as="div" color="gray" aria-hidden>
              <ChatBubbleIcon />
            </Text>
            <Flex direction="column" gap="1">
              <Flex align="center" gap="2" wrap="wrap">
                <Text size="2" weight="medium">
                  Instagram messages
                </Text>
                <Badge color="gray" variant="soft">
                  Not supported yet
                </Badge>
              </Flex>
              <Text size="2" color="gray">
                We can't read Instagram messages. After the scan, you can add anyone who only messaged you there by hand.
              </Text>
            </Flex>
          </Flex>
        </Card>
      </Flex>

      <Flex direction="column" gap="2">
        <Text as="label" size="2" weight="medium" id="c-lookback">
          How far back to look
        </Text>
        <Select.Root value={lookback} onValueChange={setLookback} size="2">
          <Select.Trigger aria-labelledby="c-lookback" />
          <Select.Content>
            {LOOKBACK.map((l) => (
              <Select.Item key={l.value} value={l.value}>
                {l.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
        <Text size="1" color="gray">
          Further back finds more past clients but takes longer.
        </Text>
      </Flex>

      <Separator size="4" />

      {/* H-010: the page's one primary action. Disabled with the reason next to it (H-004, states.md row 56). */}
      <Flex direction="column" gap="2">
        <Button size="3" disabled={connectedCount === 0 || anyConnecting} onClick={onScan}>
          Find my clients
        </Button>
        {connectedCount === 0 ? (
          <Text size="1" color="gray" id="c-find-reason">
            Connect at least one place first.
          </Text>
        ) : (
          <Text size="1" color="gray">
            We'll look in {connectedCount === 2 ? "your email and gallery tool" : connections.email.status === "connected" ? "your email" : "your gallery tool"}.
            You'll check every client before it's added.
          </Text>
        )}
      </Flex>

      {/* Critique C-2: saying no to inbox access is a real route that still fills the client list. A visible
          secondary button (soft, so "Find my clients" stays the one solid primary, H-010), not a link with a toast. */}
      <Card variant="surface">
        <Flex direction="column" gap="2">
          <Text size="2" weight="medium">
            Rather not connect anything?
          </Text>
          <Text size="2" color="gray">
            Paste or type your clients instead. Nothing is read, and you can connect later.
          </Text>
          <Box>
            <Button size="3" variant="soft" color="gray" onClick={onManual}>
              Add clients without connecting
            </Button>
          </Box>
        </Flex>
      </Card>

      <MockSignIn
        kind={signIn}
        provider={signIn ? connections[signIn].provider : null}
        onAllow={() => {
          set(signIn, { status: "connected" });
          setSignIn(null);
        }}
        onDeny={() => {
          set(signIn, { status: "denied" });
          setSignIn(null);
        }}
      />
    </Flex>
  );
}

function BackLink({ onBack }) {
  return (
    <Box>
      <Button variant="ghost" color="gray" size="2" onClick={onBack}>
        <ArrowLeftIcon aria-hidden /> Back
      </Button>
    </Box>
  );
}

function ConnectionCard({ kind, conn, onProvider, onConnect, onCancel, onDisconnect }) {
  const meta = META[kind];
  const Icon = meta.icon;
  const reads = READS[kind];
  const provider = meta.providers.find((p) => p.value === conn.provider);
  const name = provider.label;
  const labelId = `c-${kind}-provider`;
  const service = meta.service[conn.provider];

  return (
    <Card size="2">
      <Flex direction="column" gap="3">
        <Flex align="center" justify="between" gap="3" wrap="wrap">
          <Flex align="center" gap="2">
            <Text as="div" color="gray" aria-hidden>
              <Icon />
            </Text>
            <Heading as="h3" size="3">
              {meta.title}
            </Heading>
          </Flex>
          {conn.status === "connected" && (
            <Badge color="green" variant="soft">
              <CheckCircledIcon aria-hidden /> Connected to {name}
            </Badge>
          )}
        </Flex>

        {conn.status !== "connected" && (
          <Flex direction="column" gap="1">
            <Text as="label" size="2" id={labelId}>
              Which {kind === "email" ? "email" : "gallery tool"} do you use?
            </Text>
            <Select.Root value={conn.provider} onValueChange={onProvider} disabled={conn.status === "connecting"}>
              <Select.Trigger aria-labelledby={labelId} />
              <Select.Content>
                {meta.providers.map((p) => (
                  <Select.Item key={p.value} value={p.value}>
                    {p.label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          </Flex>
        )}

        {/* What we read and why: shown on every card, before connecting (trust is this concept's main risk). */}
        <Text size="2" color="gray">
          {reads.why}
        </Text>
        <Box>
          <Text as="p" size="1" weight="medium" color="gray">
            We read
          </Text>
          <ul className="concept-c-list">
            {reads.reads.map((r) => (
              <li key={r}>
                <Text size="2">{r}</Text>
              </li>
            ))}
          </ul>
          <Text as="p" size="1" weight="medium" color="gray">
            We never
          </Text>
          <ul className="concept-c-list">
            {reads.never.map((r) => (
              <li key={r}>
                <Text size="2">{r}</Text>
              </li>
            ))}
          </ul>
        </Box>

        {!provider.supported && (
          // Unsupported tool: plain words, a way forward, no dead Connect button (row 41, H-004).
          <Callout.Root color="gray" size="1">
            <Callout.Icon>
              <CrossCircledIcon />
            </Callout.Icon>
            <Callout.Text>
              We can't connect to that {kind === "email" ? "email provider" : "gallery tool"} yet. We work with{" "}
              {meta.providers
                .filter((p) => p.supported)
                .map((p) => p.label)
                .join(" and ")}
              . You can still connect your {kind === "email" ? "gallery tool" : "email"}, or add these clients by hand
              later.
            </Callout.Text>
          </Callout.Root>
        )}

        {conn.status === "denied" && (
          // Permission denied on the other service: says which, and how to retry (row 39, H-004).
          <Callout.Root color="red" size="1" role="alert">
            <Callout.Icon>
              <ExclamationTriangleIcon />
            </Callout.Icon>
            <Callout.Text>
              You didn't allow access in {service}, so we can't look for clients there. To try again, choose Connect and
              select "Allow read-only access". Or skip it: connect only your {kind === "email" ? "gallery tool" : "email"}, or add
              clients without connecting (below).
            </Callout.Text>
          </Callout.Root>
        )}

        {provider.supported && (
          <Flex gap="3" align="center" wrap="wrap">
            {conn.status === "connected" ? (
              <DisconnectButton name={name} kind={kind} onConfirm={onDisconnect} />
            ) : conn.status === "connecting" ? (
              <>
                {/* H-002: shows it's waiting on the other service, and can be cancelled */}
                <Button size="2" variant="soft" loading>
                  Connecting
                </Button>
                <Text size="2" color="gray">
                  Waiting for {service} sign-in…
                </Text>
                <Button size="2" variant="ghost" color="gray" onClick={onCancel}>
                  Cancel
                </Button>
              </>
            ) : (
              // Each card's own action is soft, so the page keeps one solid primary (H-010).
              <Button size="2" variant="soft" onClick={onConnect}>
                {conn.status === "denied" ? `Try ${name} again` : `Connect ${name}`}
              </Button>
            )}
          </Flex>
        )}
      </Flex>
    </Card>
  );
}

function DisconnectButton({ name, kind, onConfirm }) {
  // H-003: names the tool and the effect, then Undo in a toast.
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button size="2" variant="soft" color="gray">
          Disconnect
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="calc(var(--space-9) * 6)" className="motion-scale">
        <AlertDialog.Title>Disconnect {name}?</AlertDialog.Title>
        <AlertDialog.Description size="2">
          We'll stop reading your {kind === "email" ? "email" : "galleries"}. Clients you've already added stay in your
          list.
        </AlertDialog.Description>
        <Flex gap="3" mt="4" justify="end" wrap="wrap">
          <AlertDialog.Cancel>
            <Button variant="soft" color="gray">
              Keep connected
            </Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button color="red" onClick={onConfirm}>
              Disconnect {name}
            </Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}

/** Prototype stand-in for the other service's own consent screen, so "allow" and "don't allow" are both clickable. */
function MockSignIn({ kind, provider, onAllow, onDeny }) {
  if (!kind) return null;
  const service = META[kind].service[provider];
  const reads = READS[kind];
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onDeny()}>
      <Dialog.Content maxWidth="calc(var(--space-9) * 6)" className="motion-scale">
        <Flex mb="2">
          <Badge color="gray" variant="outline">
            Prototype only: stands in for {service}'s own screen
          </Badge>
        </Flex>
        <Dialog.Title>Allow read-only access?</Dialog.Title>
        <Dialog.Description size="2" mb="3">
          The app is asking {service} to let it read:
        </Dialog.Description>
        <ul className="concept-c-list">
          {reads.reads.map((r) => (
            <li key={r}>
              <Text size="2">{r}</Text>
            </li>
          ))}
        </ul>
        <Flex gap="3" mt="4" justify="end" wrap="wrap">
          <Button variant="soft" color="gray" onClick={onDeny}>
            Don't allow
          </Button>
          <Button onClick={onAllow}>Allow read-only access</Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
