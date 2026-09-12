'use client';

import { useEffect, useState } from 'react';
import type {
  ClaimSimulatorResponse,
  PolicyDecode,
  ScenarioPresetSummary,
} from '@/types/policy-decode';
import { CLAIM_VERDICT_LABELS } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';
import { fetchScenarioPresets, simulateClaimScenario } from '@/lib/api';

interface ClaimSimulatorProps {
  decode: PolicyDecode;
}

const VERDICT_STYLES: Record<ClaimSimulatorResponse['verdict'], string> = {
  covered: 'border-emerald-200 bg-emerald-50 text-emerald-950',
  excluded: 'border-rose-200 bg-rose-50 text-rose-950',
  conditional: 'border-amber-200 bg-amber-50 text-amber-950',
  insufficient_info: 'border-slate-200 bg-slate-50 text-slate-800',
};

export function ClaimSimulator({ decode }: ClaimSimulatorProps) {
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
    <section className="rounded-3xl border border-white/80 bg-white/90 p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">Would this be covered?</h3>
      <p className="mt-1 text-sm text-slate-600">
        Tap a common scenario or describe your own. Every verdict links back to clauses in this
        document — not generic insurance advice.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onPresetClick(preset)}
            disabled={loading}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              selectedPresetId === preset.id
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void runSimulation(selectedPresetId, scenario);
        }}
      >
        <label className="block text-sm font-medium text-slate-700" htmlFor="claim-scenario">
          Or describe your situation
        </label>
        <textarea
          id="claim-scenario"
          value={scenario}
          onChange={(event) => {
            setScenario(event.target.value);
            setSelectedPresetId(null);
          }}
          rows={3}
          placeholder="Example: I was hospitalized for dengue in month 2 of the policy…"
          className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-teal-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? 'Checking clauses…' : 'Check against this policy'}
        </button>
      </form>

      {error ? <p className="mt-3 text-sm text-rose-700">{error}</p> : null}

      {result ? (
        <div className={`mt-6 rounded-2xl border p-4 ${VERDICT_STYLES[result.verdict]}`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide">
              {CLAIM_VERDICT_LABELS[result.verdict]}
            </span>
            <span className="text-xs opacity-70">
              via {result.engine === 'rules' ? 'document rules' : 'AI assist on cited clauses only'}
            </span>
          </div>
          <p className="mt-2 text-base font-medium">{result.summary}</p>
          <p className="mt-2 text-sm leading-relaxed opacity-90">{result.explanation}</p>
          <p className="mt-3 text-xs opacity-80">{result.disclaimer}</p>

          {result.clause_refs.length > 0 ? (
            <div className="mt-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">Grounded in these clauses</h4>
              {result.clause_refs.map((ref) => {
                const clause = decode.clauses[ref.clause_key];
                if (!clause) return null;
                return (
                  <div
                    key={`${ref.clause_key}-${ref.role}`}
                    className="rounded-xl border border-slate-200 bg-white/80 p-3 text-slate-800"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <ClassificationBadge classification={clause.classification} />
                      <span className="text-xs text-slate-500">{ref.role}</span>
                      {clause.citation ? (
                        <span className="text-xs text-slate-500">p.{clause.citation.page}</span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm font-medium">{clause.value ?? ref.clause_key}</p>
                    <p className="mt-1 text-sm text-slate-600">{clause.decode}</p>
                    {clause.citation ? (
                      <blockquote className="mt-2 border-l-2 border-teal-400 pl-3 text-xs text-slate-600">
                        {clause.citation.excerpt}
                      </blockquote>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
