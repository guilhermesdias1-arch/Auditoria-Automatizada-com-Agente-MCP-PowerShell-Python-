import { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { CODE_CONTRACTS, MCP_TOOLS } from '../data/auditLabData';

type ToolFilter = 'all' | 'Python' | 'PowerShell' | 'gated';
type CodeTab = 'python' | 'powershell' | 'policy';

export function ArchitectureSection() {
  const [toolFilter, setToolFilter] = useState<ToolFilter>('all');
  const [codeTab, setCodeTab] = useState<CodeTab>('python');
  const [copiedCode, setCopiedCode] = useState(false);

  const filteredTools = MCP_TOOLS.filter((tool) => {
    if (toolFilter === 'all') return true;
    if (toolFilter === 'gated') return tool.approvalRequired;
    return tool.language === toolFilter;
  });

  const handleCopyContract = async () => {
    try {
      await navigator.clipboard.writeText(CODE_CONTRACTS[codeTab]);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <section id="arquitetura" className="no-print border-b border-[#dce1e8] bg-white">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#64748b] mb-2">
            01. Arquitetura do agente · Camada de controle determinística
          </p>
          <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.25rem)] font-bold tracking-[-0.02em] text-[#111827] text-balance mb-3">
            Permissões moram no servidor MCP, não no prompt
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#4b5563]">
            O orquestrador recebe apenas contratos tipados e saídas sanitizadas. Allowlists de
            comandos, bloqueios de escrita e validação de CIDR são aplicados fora do modelo de
            linguagem para conter falhas de interpretação e prompt injection indireta.
          </p>
        </div>

        {/* Diagrama de fluxo horizontal em 4 estágios (superfície única, sem cards aninhados) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          {[
            {
              step: 'Etapa 1',
              title: 'Orquestrador (IA)',
              detail: 'Planeja sequência de leitura, cruza achados e redige resumo executivo.',
              boundary: 'Sem credenciais · sem shell direto',
            },
            {
              step: 'Etapa 2',
              title: 'Política e Gate Humano',
              detail: 'Valida allowlist, CIDR autorizado e retém varreduras ativas até aprovação.',
              boundary: 'Hard deny fora do código do modelo',
            },
            {
              step: 'Etapa 3',
              title: 'Servidores MCP',
              detail: 'mcp-net-audit (Python) e mcp-sec-win-identity (PowerShell / Graph).',
              boundary: 'Read-only · JEA · redação de secrets',
            },
            {
              step: 'Etapa 4',
              title: 'Evidência e Trilha',
              detail: 'Grava NDJSON append-only com encadeamento SHA-256 e estado da decisão.',
              boundary: 'Alvos sintéticos RFC 5737 / .test',
            },
          ].map((node, idx) => (
            <div
              key={node.step}
              className="relative p-5 rounded-lg border border-[#dce1e8] bg-[#f8fafc] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-[#64748b]">{node.step}</span>
                  {idx < 3 && (
                    <ArrowRight
                      className="hidden md:block w-3.5 h-3.5 text-[#94a3b8]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h3 className="font-display text-base font-semibold text-[#111827] mb-1.5">
                  {node.title}
                </h3>
                <p className="text-sm leading-[1.5] text-[#4b5563]">{node.detail}</p>
              </div>
              <p className="mt-4 pt-3 border-t border-[#e2e8f0] text-xs font-mono text-[#1e40af]">
                {node.boundary}
              </p>
            </div>
          ))}
        </div>

        {/* Tabela de ferramentas MCP expostas */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#111827]">
                Ferramentas MCP expostas ({filteredTools.length})
              </h3>
              <p className="text-sm text-[#4b5563] mt-1">
                Catálogo completo com escopo mínimo, tempo limite e regra de contenção.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filtrar ferramentas MCP"
              className="inline-flex items-center gap-1 p-1 rounded-md bg-[#edf0f4] self-start"
            >
              {(
                [
                  { id: 'all', label: 'Todas' },
                  { id: 'Python', label: 'Python' },
                  { id: 'PowerShell', label: 'PowerShell' },
                  { id: 'gated', label: 'Gate humano' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setToolFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af] ${
                    toolFilter === tab.id
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4b5563] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#dce1e8] rounded-lg">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#f4f6f8] border-b border-[#dce1e8] text-xs font-semibold text-[#4b5563]">
                  <th className="py-3 px-4">Ferramenta</th>
                  <th className="py-3 px-4">Servidor / Stack</th>
                  <th className="py-3 px-4">Escopo de acesso</th>
                  <th className="py-3 px-4">Aprovação</th>
                  <th className="py-3 px-4 text-right">Timeout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e9f0] text-sm">
                {filteredTools.map((tool) => (
                  <tr key={tool.id} className="hover:bg-[#f8fafc] transition-colors">
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-mono text-[13px] font-medium text-[#111827]">
                        {tool.name}
                      </p>
                      <p className="text-xs text-[#64748b] mt-1 max-w-[34ch]">
                        {tool.description}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <p className="font-mono text-xs text-[#111827]">{tool.server}</p>
                      <p className="text-xs text-[#64748b] mt-0.5">{tool.language}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="text-xs font-medium text-[#111827]">{tool.scope}</p>
                      <p className="text-xs text-[#64748b] mt-0.5 max-w-[38ch]">
                        {tool.allowlistRule}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      {tool.approvalRequired ? (
                        <span className="text-xs font-semibold text-[#b45309]">
                          Humana obrigatória
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-[#15803d]">
                          Read-only automático
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right font-mono text-xs text-[#4b5563] tabular-nums whitespace-nowrap">
                      {tool.timeoutSec}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inspetor de contratos Python, PowerShell e YAML de política */}
        <div className="border border-[#dce1e8] rounded-lg overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#f4f6f8] border-b border-[#dce1e8]">
            <div role="tablist" aria-label="Contratos de código" className="flex items-center gap-1">
              {(
                [
                  { id: 'python', label: 'Python (FastMCP)' },
                  { id: 'powershell', label: 'PowerShell (JEA / Graph)' },
                  { id: 'policy', label: 'Política YAML' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={codeTab === tab.id}
                  onClick={() => setCodeTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af] ${
                    codeTab === tab.id
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4b5563] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyContract}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4b5563] hover:text-[#111827] bg-white border border-[#dce1e8] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803d]" aria-hidden="true" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copiar trecho
                </>
              )}
            </button>
          </div>
          <pre className="p-5 bg-[#0f172a] text-[#e2e8f0] text-xs leading-[1.6] overflow-x-auto font-mono">
            <code>{CODE_CONTRACTS[codeTab]}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
