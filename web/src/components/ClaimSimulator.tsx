'use client';

import { useEffect, useState } from 'react';
import type {
  ClaimSimulatorResponse,
  ClaimVerdict,
  PolicyDecode,
  ScenarioPresetSummary,
} from '@/types/policy-decode';
import { CLAIM_VERDICT_LABELS } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';
import { Stamp, type StampTone } from '@/components/decode/Stamp';
import { Button } from '@/components/ui/Button';
import { Surface } from '@/components/ui/Surface';
import { fetchScenarioPresets, simulateClaimScenario } from '@/lib/api';

const VERDICT_TONE: Record<ClaimVerdict, StampTone> = {
  covered: 'covered',
  excluded: 'excluded',
  conditional: 'conditional',
  insufficient_info: 'neutral',
};

export function ClaimSimulator({ decode }: { decode: PolicyDecode }) {
  const [presets, setPresets] = useState<ScenarioPresetSummary[]>([]);
  const [scenario, setScenario] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [result, setResult] = useState<ClaimSimulatorResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchScenarioPresets(decode.identity.policy_type)
      .then((items) => {
        if (!cancelled) setPresets(items);
      })
      .catch(() => {
        if (!cancelled) setPresets([]);
      });
    return () => {
      cancelled = true;
    };
  }, [decode.identity.policy_type]);

  const runSimulation = async (presetId: string | null, text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      setError('Describe your situation in at least a few words.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await simulateClaimScenario(decode, trimmed, presetId);
      setResult(response);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  const onPresetClick = (preset: ScenarioPresetSummary) => {
    setSelectedPresetId(preset.id);
    setScenario(preset.label);
    void runSimulation(preset.id, preset.label);
  };

  return (
    <section className="space-y-4">
      <div>
        <p className="label">What if</p>
        <h2 className="mt-1.5 text-xl">Would this be covered?</h2>
        <p className="measure mt-2 text-sm text-ink-soft">
          {presets.length > 0
            ? 'Tap a common scenario or describe your own.'
            : 'Describe your situation below.'}{' '}
          Every verdict is tied back to clauses in this document — never to generic insurance
          advice.
        </p>
      </div>

      <Surface variant="paper" padding="lg" className="space-y-4">
        <div
          role="group"
          aria-label="Common scenarios"
          className={presets.length > 0 ? 'flex flex-wrap gap-1.5' : 'hidden'}
        >
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPresetClick(preset)}
              disabled={loading}
              aria-pressed={selectedPresetId === preset.id}
              className={
                'min-h-11 rounded-[var(--r-full)] px-3.5 text-xs font-semibold transition-[background-color,box-shadow,color] duration-[var(--dur-fast)] disabled:opacity-60 sm:min-h-9 ' +
                (selectedPresetId === preset.id
                  ? 'bg-brand text-ink-invert shadow-[var(--lift-1),var(--specular),var(--thickness)]'
                  : 'bg-[var(--clay)] text-ink-soft shadow-[var(--specular-soft),var(--thickness),var(--rim)] hover:text-ink')
              }
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            void runSimulation(selectedPresetId, scenario);
          }}
        >
          <label htmlFor="claim-scenario" className="block">
            <span className="label">Or describe your situation</span>
          </label>
          <textarea
            id="claim-scenario"
            value={scenario}
            onChange={(event) => {
              setScenario(event.target.value);
              setSelectedPresetId(null);
            }}
            rows={3}
            placeholder="Example: I was hospitalised for dengue in month 2 of the policy…"
            className="w-full resize-y rounded-[var(--r-md)] bg-paper-deep px-3.5 py-3 text-sm leading-relaxed text-ink shadow-[var(--press),var(--rim)] outline-none placeholder:text-ink-mute"
          />
          <Button type="submit" disabled={loading}>
            {loading ? 'Checking clauses…' : 'Check against this policy'}
          </Button>
        </form>

        {error ? (
          <p role="alert" className="text-sm font-medium text-[var(--excluded-ink)]">
            {error}
          </p>
        ) : null}
      </Surface>

      {result ? (
        <Surface
          variant="paper"
          padding="lg"
          className={
            'enter-forward border-l-4 ' +
            (result.verdict === 'covered'
              ? 'border-l-[var(--covered)]'
              : result.verdict === 'excluded'
                ? 'border-l-[var(--excluded)]'
                : result.verdict === 'conditional'
                  ? 'border-l-[var(--conditional)]'
                  : 'border-l-[var(--neutral)]')
          }
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="label">Verdict</p>
              <h3 className="mt-1 text-lg text-ink">{CLAIM_VERDICT_LABELS[result.verdict]}</h3>
              <p className="mt-1 text-[11px] text-ink-mute">
                via{' '}
                {result.engine === 'rules'
                  ? 'document rules'
                  : 'AI assist, restricted to cited clauses'}
              </p>
            </div>
            <Stamp label={CLAIM_VERDICT_LABELS[result.verdict]} tone={VERDICT_TONE[result.verdict]} />
          </div>

          <p className="mt-4 text-base font-medium text-ink">{result.summary}</p>
          <p className="measure mt-2 text-sm leading-relaxed text-ink-soft">{result.explanation}</p>
          <p className="mt-3 text-[11px] leading-relaxed text-ink-mute">{result.disclaimer}</p>

          {result.clause_refs.length > 0 ? (
            <div className="mt-5 space-y-2.5">
              <h4 className="label">Grounded in these clauses</h4>
              {result.clause_refs.map((ref) => {
                const clause = decode.clauses[ref.clause_key];
                if (!clause) return null;
                return (
                  <div
                    key={`${ref.clause_key}-${ref.role}`}
                    className="rounded-[var(--r-md)] bg-[var(--clay)] p-3 shadow-[var(--specular-soft),var(--thickness),var(--rim)]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <ClassificationBadge classification={clause.classification} />
                      <span className="label">{ref.role}</span>
                      {clause.citation ? (
                        <span className="tnum text-[11px] text-ink-mute">
                          p.{clause.citation.page}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink">
                      {clause.value ?? ref.clause_key}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{clause.decode}</p>
                    {clause.citation ? (
                      <blockquote className="mt-2 border-l-2 border-[var(--brand)] pl-3 font-display text-xs leading-relaxed text-ink-soft">
                        {clause.citation.excerpt}
                      </blockquote>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}
        </Surface>
      ) : null}
    </section>
  );
}
