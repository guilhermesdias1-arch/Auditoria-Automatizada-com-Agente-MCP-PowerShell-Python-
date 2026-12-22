import { useState } from 'react';
import { CheckCircle2, Play, ShieldAlert, XCircle } from 'lucide-react';
import type { AuditRoutine, Severity } from '../data/auditLabData';

export type ExtendedScanState = 'pending' | 'approved' | 'rejected';

interface RoutinesSectionProps {
  routines: AuditRoutine[];
  executedIds: string[];
  extendedScanState: ExtendedScanState;
  onExecuteRoutine: (routineId: string) => void;
  onDecisionExtendedScan: (decision: 'approved' | 'rejected') => void;
}

const SEVERITY_LABEL: Record<Severity, { text: string; className: string }> = {
  crítico: { text: 'Crítico', className: 'text-[#b91c1c] font-semibold' },
  alto: { text: 'Alto', className: 'text-[#b45309] font-semibold' },
  médio: { text: 'Médio', className: 'text-[#1e40af] font-medium' },
  informativo: { text: 'Informativo', className: 'text-[#4b5563] font-medium' },
};

export function RoutinesSection({
  routines,
  executedIds,
  extendedScanState,
  onExecuteRoutine,
  onDecisionExtendedScan,
}: RoutinesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(routines[0].id);

  const selectedRoutine = routines.find((r) => r.id === selectedId) ?? routines[0];
  const isExecuted = executedIds.includes(selectedRoutine.id);

  const visibleFindings = selectedRoutine.findings.filter((f) => {
    if (f.requiresExtendedScan) {
      return extendedScanState === 'approved';
    }
    return true;
  });

  const hiddenFindingsCount = selectedRoutine.findings.filter(
    (f) => f.requiresExtendedScan && extendedScanState !== 'approved'
  ).length;

  return (
    <section id="rotinas" className="no-print border-b border-[#dce1e8] bg-[#f4f6f8]">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#64748b] mb-2">
            02. Cinco rotinas de auditoria · Execução simulada local
          </p>
          <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.25rem)] font-bold tracking-[-0.02em] text-[#111827] text-balance mb-3">
            Inspeção determinística em rede, hosts e identidade
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#4b5563]">
            Selecione uma rotina para revisar o comando seguro, os ativos sintéticos e os desvios
            encontrados. Na rotina 04 (Portas Abertas), o gate de aprovação humana controla se a
            varredura estendida será registrada na trilha de auditoria.
          </p>
        </div>

        {/* Barra de seleção horizontal das 5 rotinas */}
        <div
          role="tablist"
          aria-label="Rotinas de auditoria"
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#e8ecf2] mb-8 w-fit max-w-full"
        >
          {routines.map((rt) => {
            const active = rt.id === selectedRoutine.id;
            const done = executedIds.includes(rt.id);
            return (
              <button
                key={rt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(rt.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af] ${
                  active
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4b5563] hover:text-[#111827]'
                }`}
              >
                <span className="font-mono text-[#64748b] mr-1.5 tabular-nums">{rt.index}</span>
                {rt.shortLabel}
                {done ? <span className="sr-only"> (simulada)</span> : null}
              </button>
            );
          })}
        </div>

        {/* Painel mestre de detalhe único */}
        <div className="bg-white border border-[#dce1e8] rounded-lg p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-[#e5e9f0]">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-[#64748b] mb-2">
                Rotina {selectedRoutine.index} · {selectedRoutine.server} ·{' '}
                {selectedRoutine.language} · {selectedRoutine.baselineCheckCount} verificações
              </p>
              <h3 className="font-display text-2xl font-bold text-[#111827] mb-2">
                {selectedRoutine.title}
              </h3>
              <p className="text-[15px] leading-[1.6] text-[#4b5563]">
                {selectedRoutine.objective}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onExecuteRoutine(selectedRoutine.id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1e40af] hover:bg-[#1d4ed8] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                {isExecuted ? 'Reexecutar simulação' : 'Executar simulação'}
              </button>
            </div>
          </div>

          {/* Metadados operacionais em grade limpa sem caixas internas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-[#e5e9f0] text-sm">
            <div>
              <p className="text-xs font-medium text-[#64748b] mb-1">Ferramenta e comando seguro</p>
              <p className="font-mono text-xs font-medium text-[#111827] break-words">
                {selectedRoutine.toolName}
              </p>
              <p className="text-xs text-[#4b5563] mt-1">{selectedRoutine.safeCommand}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#64748b] mb-1">Alvos sintéticos</p>
              <ul className="space-y-1 text-xs font-mono text-[#111827]">
                {selectedRoutine.scopeTargets.map((target) => (
                  <li key={target}>{target}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-[#64748b] mb-1">
                Comparativo de tempo nesta rotina
              </p>
              <p className="text-sm font-semibold text-[#111827] tabular-nums">
                {selectedRoutine.manualMinutes} min manual → {selectedRoutine.automatedSeconds}s
                automático
              </p>
              <p className="text-xs text-[#4b5563] mt-1">
                {isExecuted
                  ? 'Execução registrada na trilha de auditoria abaixo.'
                  : 'Baseline do laboratório pronta para nova execução.'}
              </p>
            </div>
          </div>

          {/* Gate interativo de aprovação humana quando aplicável */}
          {selectedRoutine.approvalGate && (
            <div className="my-6 p-5 rounded-md border border-[#dce1e8] bg-[#f8fafc] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#b45309] mb-1">
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  Gate de aprovação humana —{' '}
                  {extendedScanState === 'pending'
                    ? 'Aguardando decisão'
                    : extendedScanState === 'approved'
                      ? 'Aprovado pelo operador'
                      : 'Negado pelo operador'}
                </div>
                <p className="text-sm font-medium text-[#111827] mb-1">
                  {selectedRoutine.approvalGate.reason}
                </p>
                <p className="text-xs font-mono text-[#4b5563]">
                  Escopo: {selectedRoutine.approvalGate.requestedScope}
                </p>
                <p className="text-xs text-[#64748b] mt-1">
                  {selectedRoutine.approvalGate.riskNote}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onDecisionExtendedScan('approved')}
                  disabled={extendedScanState === 'approved'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Aprovar varredura
                </button>
                <button
                  type="button"
                  onClick={() => onDecisionExtendedScan('rejected')}
                  disabled={extendedScanState === 'rejected'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#b91c1c] bg-white border border-[#dce1e8] hover:bg-[#fef2f2] disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b91c1c]"
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Negar
                </button>
              </div>
            </div>
          )}

          {/* Lista de desvios encontrados */}
          <div className="pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h4 className="font-display text-lg font-semibold text-[#111827]">
                Desvios encontrados ({visibleFindings.length})
              </h4>
              {hiddenFindingsCount > 0 && (
                <p className="text-xs text-[#64748b]">
                  +{hiddenFindingsCount} verificação ativa retida aguardando aprovação humana.
                </p>
              )}
            </div>

            <div className="overflow-x-auto border border-[#dce1e8] rounded-md">
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead>
                  <tr className="bg-[#f4f6f8] border-b border-[#dce1e8] text-xs font-semibold text-[#4b5563]">
                    <th className="py-2.5 px-4">ID / Regra</th>
                    <th className="py-2.5 px-4">Severidade</th>
                    <th className="py-2.5 px-4">Ativo sintético</th>
                    <th className="py-2.5 px-4">Evidência e recomendação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e9f0] text-sm">
                  {visibleFindings.map((finding) => (
                    <tr key={finding.id} className="hover:bg-[#f8fafc] transition-colors">
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <p className="font-mono text-xs font-medium text-[#111827]">{finding.id}</p>
                        <p className="font-mono text-[11px] text-[#64748b] mt-0.5">
                          {finding.ruleId}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs">
                        <span className={SEVERITY_LABEL[finding.severity].className}>
                          {SEVERITY_LABEL[finding.severity].text}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top font-mono text-xs text-[#111827] whitespace-nowrap">
                        {finding.asset}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <p className="text-sm font-medium text-[#111827]">{finding.title}</p>
                        <p className="font-mono text-xs text-[#4b5563] mt-1 bg-[#f4f6f8] px-2.5 py-1.5 rounded">
                          {finding.evidence}
                        </p>
                        <p className="text-xs text-[#4b5563] mt-1.5">
                          Ação sugerida (manual): {finding.recommendation}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
