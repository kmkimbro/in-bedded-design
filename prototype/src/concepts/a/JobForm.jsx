import { useEffect, useState } from "react";
import { AlertDialog, Button, Callout, Flex, Heading, RadioCards, Text, TextField } from "@radix-ui/themes";
import { ArrowLeftIcon, CheckCircledIcon, ExclamationTriangleIcon } from "@radix-ui/react-icons";
import { SHOOT_TYPES, TODAY, formatDate } from "./data.js";

// The only setup question in Concept A: who, when, what kind of shoot. Three fields, name and date required.
// Composed from Radix (no organism for forms yet). Rules: H-005 visible labels, H-004 errors under the field,
// H-012 input kept on error and asked before discarding, H-010 one primary, H-002 saving state, H-013 shoot types shown.

function Field({ id, label, hint, error, children }) {
  return (
    <Flex direction="column" gap="1">
      <Text as="label" htmlFor={id} size="2" weight="medium">
        {label}
      </Text>
      {hint && (
        <Text id={`${id}-hint`} size="1" color="gray">
          {hint}
        </Text>
      )}
      {children}
      {error && (
        <Text id={`${id}-error`} size="2" color="red" role="alert">
          {error}
        </Text>
      )}
    </Flex>
  );
}

const validate = (v) => {
  const e = {};
  if (!v.client.trim()) e.client = "Add the client's name so you can find this job later.";
  if (!v.date) e.date = "Pick the shoot date. A rough date is fine: you can change it later.";
  else if (v.date < TODAY) e.date = "That date has passed. Pick an upcoming date. Past clients can come in later from Setup.";
  return e;
};

export function JobForm({ mode, initial, preset, lastSaved, failSave, onSaved, onCancel, onDone, onDraftChange }) {
  const [values, setValues] = useState(initial ?? { client: "", date: "", type: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(preset === "saving");
  const [saveError, setSaveError] = useState(preset === "offline");
  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    if (preset === "errors") setErrors(validate(values));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  const dirty = Boolean(values.client || values.date || values.type);
  useEffect(() => {
    onDraftChange?.(dirty ? values : null);
  }, [values, dirty, onDraftChange]);

  const set = (k) => (val) => {
    setValues((v) => ({ ...v, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (addAnother) => (ev) => {
    ev?.preventDefault();
    const e = validate(values);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(e.client ? "a-client" : "a-date")?.focus();
      return;
    }
    setSaving(true);
    setSaveError(false);
    setTimeout(() => {
      setSaving(false);
      if (failSave()) {
        setSaveError(true); // input stays where it is (H-012)
        return;
      }
      onSaved({ ...values, type: values.type || "other" }, addAnother);
      if (addAnother) setValues({ client: "", date: "", type: "" });
    }, 1100);
  };

  const first = mode === "first";
  return (
    <Flex asChild direction="column" gap="5" p="4">
      <form onSubmit={submit(false)} noValidate>
        <Flex direction="column" gap="2">
          <Flex>
            <Button type="button" variant="ghost" color="gray" size="2" onClick={() => (dirty ? setConfirmLeave(true) : onCancel())}>
              <ArrowLeftIcon aria-hidden /> Back
            </Button>
          </Flex>
          <Heading as="h2" size="6">
            {first ? "What's your next shoot?" : "Add an upcoming job"}
          </Heading>
          <Text size="2" color="gray">
            {first
              ? "Just the next one for now. Three questions, about a minute. Everything else can wait."
              : "Who, when and what kind of shoot. You can add contact details later."}
          </Text>
        </Flex>

        {lastSaved && (
          // After "Save and add another": say what was saved, and give a way out to the jobs list (critique A-1).
          <Callout.Root color="green" role="status">
            <Callout.Icon>
              <CheckCircledIcon />
            </Callout.Icon>
            <Flex direction="column" gap="2">
              <Callout.Text>
                Saved {lastSaved.client}, {formatDate(lastSaved.date)}. Add the next one, or stop here.
              </Callout.Text>
              <Flex>
                <Button type="button" variant="soft" color="gray" size="2" onClick={() => (dirty ? setConfirmLeave(true) : onDone())}>
                  Done, see my jobs
                </Button>
              </Flex>
            </Flex>
          </Callout.Root>
        )}

        <Field id="a-client" label="Client name" error={errors.client}>
          <TextField.Root
            id="a-client"
            size="3"
            value={values.client}
            onChange={(e) => set("client")(e.target.value)}
            autoComplete="off"
            aria-invalid={Boolean(errors.client)}
            aria-describedby={errors.client ? "a-client-error" : undefined}
            disabled={saving}
          />
        </Field>

        <Field id="a-date" label="Shoot date" hint="A rough date is fine." error={errors.date}>
          <TextField.Root
            id="a-date"
            size="3"
            type="date"
            min={TODAY}
            value={values.date}
            onChange={(e) => set("date")(e.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? "a-date-hint a-date-error" : "a-date-hint"}
            disabled={saving}
          />
        </Field>

        <Flex direction="column" gap="2">
          <Text id="a-type-label" size="2" weight="medium">
            Type of shoot <Text color="gray" weight="regular">(optional)</Text>
          </Text>
          <RadioCards.Root
            aria-labelledby="a-type-label"
            size="1"
            columns="2"
            gap="2"
            value={values.type}
            onValueChange={set("type")}
            disabled={saving}
          >
            {SHOOT_TYPES.map((t) => (
              <RadioCards.Item key={t.value} value={t.value}>
                <Text size="2">{t.label}</Text>
              </RadioCards.Item>
            ))}
          </RadioCards.Root>
        </Flex>

        <Flex direction="column" gap="3">
          {saveError && (
            <Callout.Root color="red" role="alert">
              <Callout.Icon>
                <ExclamationTriangleIcon />
              </Callout.Icon>
              <Callout.Text>
                Couldn't save: you seem to be offline. Everything you typed is still here. Try again when you're back
                online.
              </Callout.Text>
            </Callout.Root>
          )}
          <Button type="submit" size="3" loading={saving}>
            {saving ? "Saving" : saveError ? "Try again" : first ? "Save my next job" : "Save job"}
          </Button>
          {saving && (
            <Text size="1" color="gray" role="status">
              Saving your job…
            </Text>
          )}
          {!first && (
            <Button type="button" size="3" variant="soft" color="gray" disabled={saving} onClick={submit(true)}>
              Save and add another
            </Button>
          )}
        </Flex>

        <AlertDialog.Root open={confirmLeave} onOpenChange={setConfirmLeave}>
          <AlertDialog.Content>
            <AlertDialog.Title>Discard this job?</AlertDialog.Title>
            <AlertDialog.Description size="2">
              The details you typed{values.client ? ` for ${values.client}` : ""} will be lost.
            </AlertDialog.Description>
            <Flex gap="3" mt="4" justify="end" wrap="wrap">
              <AlertDialog.Cancel>
                <Button variant="soft" color="gray">
                  Keep editing
                </Button>
              </AlertDialog.Cancel>
              <AlertDialog.Action>
                <Button color="red" onClick={() => { onDraftChange?.(null); onCancel(true); }}>
                  Discard job details
                </Button>
              </AlertDialog.Action>
            </Flex>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </form>
    </Flex>
  );
}
