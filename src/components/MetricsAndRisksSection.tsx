import { useState } from 'react';
import { Server } from 'lucide-react';
import type { AuditRoutine, Severity } from '../data/auditLabData';
import { RISK_LIMITATIONS } from '../data/auditLabData';
import type { ExtendedScanState } from './RoutinesSection';

interface MetricsAndRisksSectionProps {
  routines: AuditRoutine[];
  extendedScanState: ExtendedScanState;
}

const LAB_RACK_IMAGE = '/src/assets/images/lab_rack_editorial_1797980725484.jpg';

export function MetricsAndRisksSection({
  routines,
  extendedScanState,
}: MetricsAndRisksSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const allFindings = routines.flatMap((rt) =>
    rt.findings.filter((f) => (!f.requiresExtendedScan ? true : extendedScanState === 'approved'))
  );

  const severityCounts: Record<Severity, number> = {
    crítico: allFindings.filter((f) => f.severity === 'crítico').length,
    alto: allFindings.filter((f) => f.severity === 'alto').length,
    médio: allFindings.filter((f) => f.severity === 'médio').length,
    informativo: allFindings.filter((f) => f.severity === 'informativo').length,
  };

  const maxManual = Math.max(...routines.map((r) => r.manualMinutes));
  const totalManual = routines.reduce((sum, r) => sum + r.manualMinutes, 0);
  const totalAutoSec = routines.reduce((sum, r) => sum + r.automatedSeconds, 0);

  return (
    <section id="metricas" className="no-print border-b border-[#dce1e8] bg-[#f4f6f8]">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        {/* Parte 4: Métricas */}
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#64748b] mb-2">
            04. Métricas de laboratório · Manual vs. automatizado
          </p>
          <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.25rem)] font-bold tracking-[-0.02em] text-[#111827] text-balance mb-3">
            Ganho de tempo está na coleta repetitiva, não na decisão
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#4b5563]">
            Comparação estimada sobre o conjunto sintético do laboratório (2 switches, 1 firewall,
            3 hosts e 1 tenant de teste com 18 usuários). O tempo de análise crítica e correção em
            janela de mudança continua humano e não está comprimido no número automatizado.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          {/* Gráfico de barras horizontais: tempo manual vs automático */}
          <div className="lg:col-span-7 bg-white border border-[#dce1e8] rounded-lg p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-5 border-b border-[#e5e9f0]">
              <h3 className="font-display text-lg font-semibold text-[#111827]">
                Tempo por rotina (coleta e validação)
              </h3>
              <p className="text-xs text-[#64748b] tabular-nums">
                Total: {totalManual} min vs. {Math.floor(totalAutoSec / 60)}m{' '}
                {String(totalAutoSec % 60).padStart(2, '0')}s
              </p>
            </div>

            <div className="space-y-5">
              {routines.map((rt) => {
                const manualWidth = (rt.manualMinutes / maxManual) * 100;
                const autoWidth = Math.max(2, (rt.automatedSeconds / 60 / maxManual) * 100);
                return (
                  <div key={rt.id}>
                    <div className="flex items-baseline justify-between gap-4 text-xs mb-1.5">
                      <span className="font-medium text-[#111827]">
                        <span className="font-mono text-[#64748b] mr-1.5 tabular-nums">
                          {rt.index}
                        </span>
                        {rt.shortLabel}
                      </span>
                      <span className="font-mono text-[#4b5563] tabular-nums whitespace-nowrap">
                        {rt.manualMinutes} min · {rt.automatedSeconds}s
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="w-full h-2.5 bg-[#edf0f4] rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-[#94a3b8] rounded-sm"
                          style={{ width: `${manualWidth}%` }}
                          aria-label={`Tempo manual: ${rt.manualMinutes} minutos`}
                        />
                      </div>
                      <div className="w-full h-2.5 bg-[#edf0f4] rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-[#1e40af] rounded-sm"
                          style={{ width: `${autoWidth}%` }}
                          aria-label={`Tempo automatizado: ${rt.automatedSeconds} segundos`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-[#e5e9f0] flex flex-wrap items-center gap-6 text-xs text-[#4b5563]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-2.5 bg-[#94a3b8] rounded-xs inline-block" aria-hidden="true" />
                Manual (CLI, planilha e conferência)
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-2.5 bg-[#1e40af] rounded-xs inline-block" aria-hidden="true" />
                Automatizado via MCP (escala proporcional)
              </span>
            </div>
          </div>

          {/* Resumo de desvios por severidade */}
          <div className="lg:col-span-5 bg-white border border-[#dce1e8] rounded-lg p-6 flex flex-col justify-between">
            <div>
              <div className="pb-4 mb-5 border-b border-[#e5e9f0]">
                <h3 className="font-display text-lg font-semibold text-[#111827]">
                  Desvios por severidade
                </h3>
                <p className="text-xs text-[#64748b] mt-1 tabular-nums">
                  {allFindings.length} achados ativos ·{' '}
                  {extendedScanState === 'approved'
                    ? 'inclui varredura estendida aprovada'
                    : 'exclui varredura estendida pendente/negada'}
                </p>
              </div>

              <div className="space-y-4">
                {(
                  [
                    {
                      label: 'Crítico',
                      count: severityCounts.crítico,
                      bar: 'bg-[#b91c1c]',
                      note: 'Telnet ativo, ACL permit any, SMBv1, admin sem MFA forte',
                    },
                    {
                      label: 'Alto',
                      count: severityCounts.alto,
                      bar: 'bg-[#b45309]',
                      note: 'SNMPv2c, VLAN nativa 1, SSH root, RDP amplo, legacy auth',
                    },
                    {
                      label: 'Médio',
                      count: severityCounts.médio,
                      bar: 'bg-[#1e40af]',
                      note: 'Syslog único, regra WinRM debug, HTTP plano, exceções CA',
                    },
                    {
                      label: 'Informativo',
                      count: severityCounts.informativo,
                      bar: 'bg-[#64748b]',
                      note: 'VLAN estacionamento sem documentação operacional',
                    },
                  ] as const
                ).map((item) => {
                  const pct =
                    allFindings.length > 0 ? Math.round((item.count / allFindings.length) * 100) : 0;
                  return (
                    <div key={item.label}>
                      <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                        <span className="font-semibold text-[#111827]">{item.label}</span>
                        <span className="font-mono text-[#4b5563] tabular-nums">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#edf0f4] rounded-sm overflow-hidden mb-1">
                        <div
                          className={`h-full ${item.bar} rounded-sm`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#64748b]">{item.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 pt-4 border-t border-[#e5e9f0] text-xs text-[#4b5563]">
              Critério: severidade atribuída por regra estática no parser do laboratório (ex.:
              ausência de MFA resistente a phishing em role privilegiada = Crítico).
            </p>
          </div>
        </div>

        {/* Parte 5: Limitações e Riscos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#64748b] mb-2">
              05. Limitações e riscos explícitos
            </p>
            <h3 className="font-display text-2xl font-bold text-[#111827] text-balance mb-3">
              Não é produção; é um laboratório controlado
            </h3>
            <p className="text-sm leading-[1.6] text-[#4b5563] mb-6">
              Um case defensivo maduro documenta exatamente onde a automação pode falhar e quais
              requisitos de segurança impedem sua promoção direta para um ambiente corporativo real.
            </p>

            <div className="rounded-lg overflow-hidden border border-[#dce1e8] bg-[#e9edf2] aspect-[4/3] flex items-center justify-center">
              {imgFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center">
                  <Server className="w-8 h-8 text-[#4b5563]" aria-hidden="true" />
                  <p className="text-xs font-medium text-[#4b5563]">
                    Bancada de testes isolada · LAB / PORTFÓLIO
                  </p>
                </div>
              ) : (
                <img
                  src={LAB_RACK_IMAGE}
                  alt="Fotografia editorial de rack de rede organizado com switch e patch panel em sala de laboratório"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <p className="text-[11px] text-[#64748b] mt-2">
              Referência visual de ambiente de laboratório isolado. Nenhum equipamento de cliente é
              retratado.
            </p>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#dce1e8] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[#f4f6f8] border-b border-[#dce1e8] text-xs font-semibold text-[#4b5563]">
                    <th className="py-3 px-4">Risco / Limitação</th>
                    <th className="py-3 px-4">Realidade no lab vs. produção</th>
                    <th className="py-3 px-4">Contenção adotada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e9f0] text-xs">
                  {RISK_LIMITATIONS.map((item) => (
                    <tr key={item.id} className="hover:bg-[#f8fafc] transition-colors">
                      <td className="py-3.5 px-4 align-top max-w-[18ch]">
                        <p className="font-mono text-[11px] text-[#64748b] mb-0.5">
                          {item.id} · {item.category}
                        </p>
                        <p className="text-sm font-semibold text-[#111827] leading-snug">
                          {item.title}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top text-[#4b5563] leading-[1.5]">
                        <p>
                          <strong className="text-[#111827] font-medium">Lab:</strong>{' '}
                          {item.labReality}
                        </p>
                        <p className="mt-1">
                          <strong className="text-[#b91c1c] font-medium">Produção:</strong>{' '}
                          {item.productionRisk}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top text-[#4b5563] leading-[1.5]">
                        {item.mitigationInLab}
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
