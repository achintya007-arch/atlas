'use client';

import { useEffect, useState } from 'react';
import type { Playbook, PlaybookStep } from '@/core/types';
import { getPlaybooks, savePlaybook } from '@/lib/atlas/dayService';
import { Sheet } from '@/ui/Sheet';

/**
 * A minimal authoring surface for the reusable guides. This edits the *form*
 * (sections + steps) — never per-day values, which live on the instance. Saving
 * bumps the playbook version; already-generated days stay frozen, future days pick
 * up the new content. Resources / extension data are intentionally not edited here
 * (Phase B); the goal is keeping the everyday text and steps current.
 */
export function PlaybookEditor({ onClose }: { onClose: () => void }) {
  const [list, setList] = useState<Playbook[]>([]);
  const [editing, setEditing] = useState<Playbook | null>(null);

  useEffect(() => {
    void getPlaybooks().then(setList);
  }, []);

  if (editing) {
    return (
      <EditForm
        playbook={editing}
        onCancel={() => setEditing(null)}
        onSaved={async () => {
          setList(await getPlaybooks());
          setEditing(null);
        }}
      />
    );
  }

  return (
    <Sheet label="Edit guides" onDismiss={onClose}>
      <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">Guides</div>
      <h2 className="mt-2 text-[20px] font-semibold text-[var(--text)]">Edit a guide</h2>
      <div className="mt-4 flex flex-col">
        {list.map((p) => (
          <button
            key={p.id}
            onClick={() => setEditing(p)}
            className="flex min-h-[44px] items-center justify-between py-2 text-left text-[15px] text-[var(--text)]"
          >
            <span>{p.title}</span>
            <span className="tabular text-[12px] text-[var(--text-faint)]">v{p.version}</span>
          </button>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <button onClick={onClose} className="min-h-[44px] text-[14px] text-[var(--text-dim)]">
          Done
        </button>
      </div>
    </Sheet>
  );
}

function EditForm({
  playbook,
  onCancel,
  onSaved,
}: {
  playbook: Playbook;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(playbook.title);
  const [purpose, setPurpose] = useState(playbook.purpose ?? '');
  const [objective, setObjective] = useState(playbook.objective ?? '');
  const [steps, setSteps] = useState<PlaybookStep[]>([...playbook.steps]);
  const [definitionOfDone, setDone] = useState(playbook.definitionOfDone ?? '');
  const [avoid, setAvoid] = useState((playbook.avoid ?? []).join('\n'));
  const [afterwards, setAfterwards] = useState(playbook.afterwards ?? '');

  const clean = (s: string): string | undefined => (s.trim() === '' ? undefined : s.trim());

  async function save() {
    const next: Playbook = {
      ...playbook,
      title: title.trim() || playbook.title,
      steps: steps.filter((s) => s.title.trim() !== ''),
      ...optional('purpose', clean(purpose)),
      ...optional('objective', clean(objective)),
      ...optional('definitionOfDone', clean(definitionOfDone)),
      ...optional('afterwards', clean(afterwards)),
      ...optional(
        'avoid',
        avoid
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
      ),
    };
    await savePlaybook(next);
    onSaved();
  }

  return (
    <Sheet label={`Edit ${playbook.title}`} onDismiss={onCancel}>
      <div className="max-h-[80vh] overflow-y-auto">
        <Field label="Title" value={title} onChange={setTitle} />
        <Field label="Why" value={purpose} onChange={setPurpose} />
        <Field label="Default objective" value={objective} onChange={setObjective} placeholder="leave blank to ask daily" />

        <div className="mt-4">
          <Label>Steps</Label>
          <div className="mt-1 flex flex-col gap-2">
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2">
                <input
                  value={s.title}
                  onChange={(e) => setSteps(steps.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                  className="flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-2.5 text-[14px] text-[var(--text)]"
                />
                <button
                  onClick={() => setSteps(steps.filter((_, j) => j !== i))}
                  aria-label="Remove step"
                  className="min-h-[44px] min-w-[44px] text-[var(--text-faint)]"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              onClick={() => setSteps([...steps, { id: crypto.randomUUID(), title: '' }])}
              className="min-h-[44px] text-left text-[14px] text-[var(--accent)]"
            >
              + Add step
            </button>
          </div>
        </div>

        <Field label="Done when" value={definitionOfDone} onChange={setDone} />
        <MultiField label="Avoid (one per line)" value={avoid} onChange={setAvoid} />
        <Field label="Afterwards" value={afterwards} onChange={setAfterwards} />

        <div className="mt-6 flex items-center justify-between">
          <button onClick={onCancel} className="min-h-[44px] text-[14px] text-[var(--text-dim)]">
            Cancel
          </button>
          <button
            onClick={() => void save()}
            className="tap-scale min-h-[44px] rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 text-[15px] font-medium text-[var(--on-accent)]"
          >
            Save
          </button>
        </div>
      </div>
    </Sheet>
  );
}

/** Build an optional property only when the value is defined (exactOptional-safe). */
function optional<K extends string, V>(key: K, value: V | undefined): Record<K, V> | Record<string, never> {
  return value === undefined ? {} : ({ [key]: value } as Record<K, V>);
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-faint)]">{children}</div>;
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="mt-4">
      <Label>{label}</Label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)]"
      />
    </div>
  );
}

function MultiField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="mt-4">
      <Label>{label}</Label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="mt-1 w-full resize-none rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-raised)] px-3 py-3 text-[15px] text-[var(--text)] focus:border-[var(--border-strong)]"
      />
    </div>
  );
}
