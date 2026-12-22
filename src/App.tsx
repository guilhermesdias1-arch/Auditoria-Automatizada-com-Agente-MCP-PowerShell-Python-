import { useMemo, useState } from 'react';
import { ArchitectureSection } from './components/ArchitectureSection';
import { AuditLogsSection } from './components/AuditLogsSection';
import { HeroSection } from './components/HeroSection';
import { MetricsAndRisksSection } from './components/MetricsAndRisksSection';
import { OnePageCaseSection } from './components/OnePageCaseSection';
import { RoutinesSection, type ExtendedScanState } from './components/RoutinesSection';
import { TopBar } from './components/TopBar';
import {
  AUDIT_ROUTINES,
  INITIAL_AUDIT_LOGS,
  LAB_CONTEXT,
  computeSimpleHash,
  type AuditLogEntry,
} from './data/auditLabData';

export default function App() {
  const [logs, setLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [executedIds, setExecutedIds] = useState<string[]>([]);
  const [extendedScanState, setExtendedScanState] = useState<ExtendedScanState>('pending');

  const appendLog = (
    draft: Omit<AuditLogEntry, 'id' | 'timestamp' | 'runId' | 'prevHash' | 'hash'>
  ) => {
    setLogs((prev) => {
      const lastHash = prev[prev.length - 1]?.hash ?? '000000000000';
      const nextIndex = String(prev.length + 1).padStart(3, '0');
      const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      const id = `LOG-${nextIndex}`;
      const hashInput = `${lastHash}|${id}|${timestamp}|${draft.tool}|${draft.decision}|${draft.summary}`;
      const nextEntry: AuditLogEntry = {
        ...draft,
        id,
        timestamp,
        runId: LAB_CONTEXT.runId,
        prevHash: lastHash,
        hash: computeSimpleHash(hashInput),
      };
      return [...prev, nextEntry];
    });
  };

  const handleExecuteRoutine = (routineId: string) => {
    const routine = AUDIT_ROUTINES.find((r) => r.id === routineId);
    if (!routine) return;

    setExecutedIds((prev) => (prev.includes(routineId) ? prev : [...prev, routineId]));

    appendLog({
      routineId: routine.id,
      actor: 'orchestrator-agent',
      server: routine.server,
      tool: routine.toolName.split(' + ')[0],
      target: routine.scopeTargets[0],
      decision: routine.id === 'rt-ports' && extendedScanState === 'pending' ? 'aprovacao_humana' : 'permitido',
      durationMs: routine.automatedSeconds * 12,
      exitStatus:
        routine.id === 'rt-ports' && extendedScanState === 'pending'
          ? 'awaiting_approval'
          : 'ok',
      summary:
        routine.id === 'rt-ports' && extendedScanState === 'pending'
          ? 'Inventário passivo concluído; varredura estendida retida novamente no gate de aprovação humana.'
          : `Simulação read-only concluída (${routine.baselineCheckCount} checagens; ${routine.findings.length} desvios no escopo sintético).`,
      payload: {
        mode: 'local_simulation',
        routine: routine.index,
        checks_run: routine.baselineCheckCount,
        write_ops_attempted: 0,
      },
    });
  };

  const handleRunAllRoutines = () => {
    const nowIds = AUDIT_ROUTINES.map((r) => r.id);
    setExecutedIds(nowIds);

    setLogs((prev) => {
      const next = [...prev];
      let lastHash = next[next.length - 1]?.hash ?? '000000000000';
      const baseMs = Date.now();

      AUDIT_ROUTINES.forEach((routine, idx) => {
        const id = `LOG-${String(next.length + 1).padStart(3, '0')}`;
        const timestamp = new Date(baseMs + idx * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');
        const isGatedPending = routine.id === 'rt-ports' && extendedScanState === 'pending';
        const decision = isGatedPending ? 'aprovacao_humana' : 'permitido';
        const summary = isGatedPending
          ? 'Ciclo completo: inventário passivo concluído e varredura estendida aguardando decisão humana.'
          : `Ciclo completo (${routine.shortLabel}): leitura read-only validada sem alterações.`;
        const hash = computeSimpleHash(`${lastHash}|${id}|${timestamp}|${routine.toolName}|${decision}`);

        next.push({
          id,
          timestamp,
          runId: LAB_CONTEXT.runId,
          routineId: routine.id,
          actor: isGatedPending ? 'policy-gate' : 'orchestrator-agent',
          server: routine.server,
          tool: routine.toolName.split(' + ')[0],
          target: routine.scopeTargets[0],
          decision,
          durationMs: 320 + idx * 95,
          exitStatus: isGatedPending ? 'awaiting_approval' : 'ok',
          summary,
          prevHash: lastHash,
          hash,
          payload: {
            mode: 'batch_simulation',
            routine: routine.index,
            baseline_checks: routine.baselineCheckCount,
            data_classification: 'synthetic_only',
          },
        });
        lastHash = hash;
      });

      return next;
    });

    const el = document.getElementById('rotinas');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDecisionExtendedScan = (decision: 'approved' | 'rejected') => {
    setExtendedScanState(decision);
    appendLog({
      routineId: 'rt-ports',
      actor: 'human-operator',
      server: 'mcp-net-audit',
      tool: 'run_scoped_port_sweep',
      target: '198.51.100.0/24',
      decision: decision === 'approved' ? 'permitido' : 'bloqueado',
      durationMs: decision === 'approved' ? 1480 : 12,
      exitStatus: decision === 'approved' ? 'approved' : 'rejected',
      summary:
        decision === 'approved'
          ? 'Operador aprovou varredura controlada (<= 50 pps). Achado F-PT-03 (TCP/8089) adicionado ao relatório.'
          : 'Operador negou a varredura estendida. Apenas o inventário passivo permanece no relatório.',
      payload: {
        human_decision: decision,
        cidr: '198.51.100.0/24',
        max_rate_pps: 50,
        findings_unlocked: decision === 'approved' ? ['F-PT-03'] : [],
      },
    });
  };

  const handlePrintCase = () => {
    window.print();
  };

  const metrics = useMemo(() => {
    const totalManualMinutes = AUDIT_ROUTINES.reduce((acc, r) => acc + r.manualMinutes, 0);
    const totalAutomatedSeconds = AUDIT_ROUTINES.reduce((acc, r) => acc + r.automatedSeconds, 0);
    const activeFindings = AUDIT_ROUTINES.flatMap((rt) =>
      rt.findings.filter((f) => (!f.requiresExtendedScan ? true : extendedScanState === 'approved'))
    );
    const criticalCount = activeFindings.filter((f) => f.severity === 'crítico').length;
    const highCount = activeFindings.filter((f) => f.severity === 'alto').length;
    const blockedLogCount = logs.filter((l) => l.decision === 'bloqueado').length;
    return {
      totalManualMinutes,
      totalAutomatedSeconds,
      totalFindings: activeFindings.length,
      criticalCount,
      highCount,
      blockedLogCount,
    };
  }, [extendedScanState, logs]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f8] text-[#111827]">
      <TopBar onPrintCase={handlePrintCase} />

      <main className="flex-1">
        <HeroSection
          totalManualMinutes={metrics.totalManualMinutes}
          totalAutomatedSeconds={metrics.totalAutomatedSeconds}
          totalFindings={metrics.totalFindings}
          onRunAllRoutines={handleRunAllRoutines}
        />

        <ArchitectureSection />

        <RoutinesSection
          routines={AUDIT_ROUTINES}
          executedIds={executedIds}
          extendedScanState={extendedScanState}
          onExecuteRoutine={handleExecuteRoutine}
          onDecisionExtendedScan={handleDecisionExtendedScan}
        />

        <AuditLogsSection logs={logs} />

        <MetricsAndRisksSection
          routines={AUDIT_ROUTINES}
          extendedScanState={extendedScanState}
        />

        <OnePageCaseSection
          totalManualMinutes={metrics.totalManualMinutes}
          totalAutomatedSeconds={metrics.totalAutomatedSeconds}
          totalFindings={metrics.totalFindings}
          criticalCount={metrics.criticalCount}
          highCount={metrics.highCount}
          blockedLogCount={metrics.blockedLogCount}
          extendedScanState={extendedScanState}
          onPrintCase={handlePrintCase}
        />
      </main>

      <footer className="no-print border-t border-[#dce1e8] bg-[#f4f6f8]">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#64748b]">
          <p>
            Auditoria Lab · {LAB_CONTEXT.classification} · Todos os IPs, hosts e identidades são
            fictícios ({LAB_CONTEXT.addressRanges}).
          </p>
          <p>
            Simulação determinística local · Nenhuma coleta externa ou alteração de rede é
            executada pelo navegador.
          </p>
        </div>
      </footer>
    </div>
  );
}
