import { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { LAB_CONTEXT } from '../data/auditLabData';
import type { ExtendedScanState } from './RoutinesSection';

interface OnePageCaseSectionProps {
  totalManualMinutes: number;
  totalAutomatedSeconds: number;
  totalFindings: number;
  criticalCount: number;
  highCount: number;
  blockedLogCount: number;
  extendedScanState: ExtendedScanState;
  onPrintCase: () => void;
}

export function OnePageCaseSection({
  totalManualMinutes,
  totalAutomatedSeconds,
  totalFindings,
  criticalCount,
  highCount,
  blockedLogCount,
  extendedScanState,
  onPrintCase,
}: OnePageCaseSectionProps) {
  const [copiedMd, setCopiedMd] = useState(false);

  const autoMin = Math.floor(totalAutomatedSeconds / 60);
  const autoSec = String(totalAutomatedSeconds % 60).padStart(2, '0');
  const reductionPct = (
    ((totalManualMinutes * 60 - totalAutomatedSeconds) / (totalManualMinutes * 60)) *
    100
  ).toFixed(1).replace('.', ',');

  const markdownSummary = `# Case de Portfólio — Auditoria Automatizada de Rede e Segurança com MCP
> Classificação: **${LAB_CONTEXT.classification}** · Dados sintéticos (${LAB_CONTEXT.addressRanges}, ${LAB_CONTEXT.tenantName}) · Não é ambiente de produção.

## Problema
Auditar manualmente switches, VLAN/ACL, hardening de hosts, exposição de portas e políticas MFA/Conditional Access consome ~${totalManualMinutes} minutos por ciclo de laboratório, gera evidências inconsistentes em planilhas e aumenta o risco de erro operacional ao executar comandos privilegiados.

## Automação
Dois servidores MCP customizados com escopo estrito de leitura:
- **mcp-net-audit (Python / FastMCP):** comandos \`show\` allowlisted, redação automática de secrets, parser determinístico de VLAN/ACL e varredura ativa travada por gate de aprovação humana (TTL 300s, <= 50 pps).
- **mcp-sec-win-identity (PowerShell / JEA / Microsoft Graph):** coleta read-only de hardening (SMB, Firewall, SSH) e políticas de Acesso Condicional com anonimização de UPNs.
- A IA atua apenas como camada de orquestração e síntese; allowlists e bloqueios vivem no servidor MCP.

## Evidência
- **5 rotinas** executadas sobre ativos sintéticos (${LAB_CONTEXT.runId}).
- **${totalFindings} desvios mapeados** (${criticalCount} críticos, ${highCount} altos); varredura estendida: ${extendedScanState === 'approved' ? 'aprovada' : extendedScanState === 'rejected' ? 'negada' : 'retida no gate humano'}.
- **${blockedLogCount} tentativa(s) fora da allowlist bloqueada(s)** e registrada(s) em trilha NDJSON com hash encadeado.

## Métrica
- Tempo de coleta e validação: **${totalManualMinutes} min (manual) → ${autoMin}m ${autoSec}s (automatizado)** — redução de **${reductionPct}%** na fase determinística.
- Análise crítica, priorização de risco e mudança em produção permanecem sob responsabilidade humana.`;

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownSummary);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      setCopiedMd(false);
    }
  };

  return (
    <section id="case" className="bg-white">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#64748b] mb-2">
              06. Síntese executiva · Case de 1 página
            </p>
            <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.25rem)] font-bold tracking-[-0.02em] text-[#111827] text-balance">
              Problema → Automação → Evidência → Métrica
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#111827] bg-white border border-[#dce1e8] hover:bg-[#edf0f4] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
            >
              {copiedMd ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803d]" aria-hidden="true" />
                  Markdown copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copiar Markdown
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onPrintCase}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1e40af] hover:bg-[#1d4ed8] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Imprimir / Salvar PDF
            </button>
          </div>
        </div>

        {/* Folha de 1 página (impressão dedicada A4) */}
        <article className="print-only-page border border-[#dce1e8] rounded-lg bg-[#fcfcfd] p-8 lg:p-10">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 mb-7 border-b border-[#dce1e8]">
            <div>
              <p className="font-mono text-xs font-semibold text-[#1e40af] mb-1">
                {LAB_CONTEXT.classification} · Sem dados reais · Não é produção
              </p>
              <h3 className="font-display text-2xl font-bold text-[#111827]">
                Auditoria automatizada de rede e segurança com servidores MCP
              </h3>
            </div>
            <p className="font-mono text-xs text-[#64748b] whitespace-nowrap shrink-0">
              {LAB_CONTEXT.runId}
            </p>
          </div>

          {/* Grid 2x2: Problema -> Automação -> Evidência -> Métrica */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            <div className="pb-6 border-b border-[#e5e9f0] md:border-b">
              <p className="font-mono text-xs text-[#64748b] mb-1.5">01 · Problema</p>
              <h4 className="font-display text-lg font-semibold text-[#111827] mb-2">
                Coleta manual lenta, dispersa e sujeita a erro humano
              </h4>
              <p className="text-sm leading-[1.6] text-[#4b5563]">
                Auditar configurações de switch, VLANs/ACLs, hardening de servidores, portas
                expostas e políticas MFA/Conditional Access de forma manual exige alternar entre CLI,
                PowerShell e portais web. No escopo do laboratório isso soma cerca de{' '}
                <strong className="text-[#111827] font-semibold tabular-nums">
                  {totalManualMinutes} minutos
                </strong>{' '}
                por rodada, produz evidências difíceis de reproduzir e amplia o risco de comandos
                indevidos durante a coleta.
              </p>
            </div>

            <div className="pb-6 border-b border-[#e5e9f0] md:border-b">
              <p className="font-mono text-xs text-[#64748b] mb-1.5">02 · Automação</p>
              <h4 className="font-display text-lg font-semibold text-[#111827] mb-2">
                Servidores MCP read-only com gate humano fora do prompt
              </h4>
              <p className="text-sm leading-[1.6] text-[#4b5563]">
                Foram projetados dois servidores MCP customizados: <code className="text-xs bg-[#edf0f4] px-1 py-0.5 rounded">mcp-net-audit</code>{' '}
                (Python/FastMCP, allowlist de comandos <code className="text-xs bg-[#edf0f4] px-1 py-0.5 rounded">show</code> e redação de secrets) e{' '}
                <code className="text-xs bg-[#edf0f4] px-1 py-0.5 rounded">mcp-sec-win-identity</code>{' '}
                (PowerShell/JEA e Microsoft Graph read-only com anonimização). A IA orquestra e
                sintetiza; o controle de acesso e a aprovação de varredura ativa residem em código
                determinístico.
              </p>
            </div>

            <div>
              <p className="font-mono text-xs text-[#64748b] mb-1.5">03 · Evidência</p>
              <h4 className="font-display text-lg font-semibold text-[#111827] mb-2">
                Trilha append-only, desvios rastreáveis e bloqueio comprovado
              </h4>
              <ul className="space-y-1.5 text-sm leading-[1.55] text-[#4b5563]">
                <li>
                  • 5 rotinas padronizadas sobre IPs RFC 5737 e tenant sintético{' '}
                  <span className="font-mono text-xs">{LAB_CONTEXT.tenantName}</span>.
                </li>
                <li>
                  • <strong className="text-[#111827] font-semibold tabular-nums">{totalFindings}</strong>{' '}
                  desvios documentados com ativo, regra e evidência sanitizada ({criticalCount}{' '}
                  críticos, {highCount} altos).
                </li>
                <li>
                  • <strong className="text-[#111827] font-semibold tabular-nums">{blockedLogCount}</strong>{' '}
                  tentativa(s) de comando de escrita bloqueada(s) em log NDJSON encadeado por hash.
                </li>
                <li>
                  • Gate humano na rotina 04:{' '}
                  <strong className="text-[#111827] font-medium">
                    {extendedScanState === 'approved'
                      ? 'varredura estendida aprovada'
                      : extendedScanState === 'rejected'
                        ? 'varredura estendida negada'
                        : 'retida aguardando operador'}
                  </strong>
                  .
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-xs text-[#64748b] mb-1.5">04 · Métrica</p>
              <h4 className="font-display text-lg font-semibold text-[#111827] mb-2">
                Redução de {reductionPct}% no tempo de coleta e padronização
              </h4>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div className="p-3.5 rounded-md bg-[#f4f6f8] border border-[#e5e9f0]">
                  <p className="text-xs text-[#64748b]">Coleta manual estimada</p>
                  <p className="font-display text-2xl font-bold text-[#111827] tabular-nums mt-0.5">
                    {totalManualMinutes} min
                  </p>
                </div>
                <div className="p-3.5 rounded-md bg-[#f4f6f8] border border-[#e5e9f0]">
                  <p className="text-xs text-[#64748b]">Coleta via MCP (lab)</p>
                  <p className="font-display text-2xl font-bold text-[#1e40af] tabular-nums mt-0.5">
                    {autoMin}m {autoSec}s
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#64748b] mt-3 leading-[1.5]">
                Decisão de risco, priorização e correção permanecem 100% humanas. Os números
                refletem exclusivamente o cenário sintético de laboratório.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#dce1e8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b]">
            <span>
              Stack: Python (FastMCP) · PowerShell (JEA / Graph Read-Only) · YAML Policy · NDJSON
            </span>
            <span>
              Escopo: {LAB_CONTEXT.addressRanges} · {LAB_CONTEXT.baselineVersion}
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}
