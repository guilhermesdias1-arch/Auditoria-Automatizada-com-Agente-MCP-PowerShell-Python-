import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Download, Search } from 'lucide-react';
import type { AuditDecision, AuditLogEntry } from '../data/auditLabData';

interface AuditLogsSectionProps {
  logs: AuditLogEntry[];
}

const DECISION_STYLE: Record<AuditDecision, { label: string; className: string }> = {
  permitido: { label: 'Permitido', className: 'text-[#15803d] font-medium' },
  bloqueado: { label: 'Bloqueado', className: 'text-[#b91c1c] font-semibold' },
  aprovacao_humana: { label: 'Gate humano', className: 'text-[#b45309] font-semibold' },
};

export function AuditLogsSection({ logs }: AuditLogsSectionProps) {
  const [filter, setFilter] = useState<'all' | AuditDecision>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(logs[1]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredLogs = logs.filter((entry) => {
    if (filter !== 'all' && entry.decision !== filter) return false;
    if (!normalizedQuery) return true;
    const hay = `${entry.id} ${entry.tool} ${entry.target} ${entry.summary} ${entry.hash} ${entry.server}`.toLowerCase();
    return hay.includes(normalizedQuery);
  });

  const handleExportNdjson = () => {
    const content = logs.map((entry) => JSON.stringify(entry)).join('\n');
    const blob = new Blob([content], { type: 'application/x-ndjson;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'auditoria-lab-trilha.ndjson';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyEntry = async (entry: AuditLogEntry) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(entry, null, 2));
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="logs" className="no-print border-b border-[#dce1e8] bg-white">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#64748b] mb-2">
              03. Logs e trilha de auditoria · Formato NDJSON append-only
            </p>
            <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.25rem)] font-bold tracking-[-0.02em] text-[#111827] text-balance mb-3">
              Rastreabilidade completa de cada chamada e bloqueio
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#4b5563]">
              Cada execução registra ator, ferramenta, alvo, decisão da política, duração e hash
              encadeado ao evento anterior. As ações que você simula ou aprova acima entram
              imediatamente nesta trilha local.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportNdjson}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#111827] bg-white border border-[#dce1e8] hover:bg-[#edf0f4] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-end focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Baixar trilha .ndjson
          </button>
        </div>

        {/* Barra de filtros e busca */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div
            role="group"
            aria-label="Filtrar eventos por decisão"
            className="inline-flex items-center gap-1 p-1 rounded-md bg-[#edf0f4] self-start"
          >
            {(
              [
                { id: 'all', label: `Todos (${logs.length})` },
                { id: 'permitido', label: 'Permitidos' },
                { id: 'bloqueado', label: 'Bloqueados' },
                { id: 'aprovacao_humana', label: 'Gate humano' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af] ${
                  filter === item.id
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4b5563] hover:text-[#111827]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <label className="relative block w-full md:w-72">
            <span className="sr-only">Buscar nos logs de auditoria</span>
            <Search
              className="w-3.5 h-3.5 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar ativo, ferramenta ou hash"
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#f8fafc] border border-[#dce1e8] rounded-md text-[#111827] placeholder:text-[#64748b] focus:bg-white focus:outline-2 focus:outline-[#1e40af] focus:border-transparent"
            />
          </label>
        </div>

        {/* Tabela de trilha de auditoria */}
        <div className="border border-[#dce1e8] rounded-lg overflow-hidden">
          {filteredLogs.length === 0 ? (
            <div className="p-10 text-center bg-[#f8fafc]">
              <p className="text-sm font-medium text-[#111827] mb-1">
                Nenhum evento corresponde aos filtros atuais
              </p>
              <p className="text-xs text-[#64748b] mb-4">
                Limpe a busca ou altere o filtro de decisão para inspecionar a trilha completa.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
                className="px-4 py-2 text-xs font-medium text-[#111827] bg-white border border-[#dce1e8] hover:bg-[#edf0f4] rounded-md cursor-pointer"
              >
                Mostrar todos os eventos
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-[#f4f6f8] border-b border-[#dce1e8] text-xs font-semibold text-[#4b5563]">
                    <th className="py-3 px-4">ID / Horário UTC</th>
                    <th className="py-3 px-4">Decisão</th>
                    <th className="py-3 px-4">Ferramenta / Alvo</th>
                    <th className="py-3 px-4">Resumo</th>
                    <th className="py-3 px-4 text-right">Cadeia SHA-256</th>
                    <th className="py-3 px-4 text-right">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e9f0] text-xs">
                  {filteredLogs.map((entry) => {
                    const isOpen = expandedId === entry.id;
                    const decisionMeta = DECISION_STYLE[entry.decision];
                    return (
                      <FragmentRow
                        key={entry.id}
                        entry={entry}
                        isOpen={isOpen}
                        decisionMeta={decisionMeta}
                        copied={copiedId === entry.id}
                        onToggle={() => setExpandedId(isOpen ? null : entry.id)}
                        onCopy={() => handleCopyEntry(entry)}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-xs text-[#64748b] mt-3">
          Nota de integridade: os hashes exibidos usam função determinística local para ilustrar
          encadeamento append-only; em ambiente corporativo exigem armazenamento WORM/SIEM externo e
          assinatura criptográfica com chave gerida em KMS/HSM.
        </p>
      </div>
    </section>
  );
}

interface FragmentRowProps {
  entry: AuditLogEntry;
  isOpen: boolean;
  decisionMeta: { label: string; className: string };
  copied: boolean;
  onToggle: () => void;
  onCopy: () => void;
}

function FragmentRow({
  entry,
  isOpen,
  decisionMeta,
  copied,
  onToggle,
  onCopy,
}: FragmentRowProps) {
  return (
    <>
      <tr className="hover:bg-[#f8fafc] transition-colors">
        <td className="py-3 px-4 align-top whitespace-nowrap font-mono tabular-nums">
          <p className="font-medium text-[#111827]">{entry.id}</p>
          <p className="text-[11px] text-[#64748b] mt-0.5">
            {entry.timestamp.replace('T', ' ').replace('Z', '')}
          </p>
        </td>
        <td className="py-3 px-4 align-top whitespace-nowrap">
          <span className={decisionMeta.className}>{decisionMeta.label}</span>
          <p className="font-mono text-[11px] text-[#64748b] mt-0.5 tabular-nums">
            {entry.durationMs} ms
          </p>
        </td>
        <td className="py-3 px-4 align-top">
          <p className="font-mono font-medium text-[#111827]">{entry.tool}</p>
          <p className="font-mono text-[11px] text-[#64748b] mt-0.5">{entry.target}</p>
        </td>
        <td className="py-3 px-4 align-top text-[#4b5563] max-w-[34ch] leading-[1.45]">
          {entry.summary}
        </td>
        <td className="py-3 px-4 align-top text-right font-mono text-[11px] text-[#4b5563] whitespace-nowrap tabular-nums">
          {entry.hash}
        </td>
        <td className="py-3 px-4 align-top text-right whitespace-nowrap">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1e40af] hover:bg-[#edf2ff] rounded transition-colors cursor-pointer"
          >
            JSON
            {isOpen ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-[#0f172a] text-[#e2e8f0]">
          <td colSpan={6} className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-mono text-[#94a3b8]">
              <span>
                prev_hash: {entry.prevHash} → hash: {entry.hash} · actor: {entry.actor}
              </span>
              <button
                type="button"
                onClick={onCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#1e293b] text-[#e2e8f0] hover:bg-[#334155] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" aria-hidden="true" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    Copiar JSON
                  </>
                )}
              </button>
            </div>
            <pre className="text-[11px] leading-[1.55] font-mono overflow-x-auto">
              <code>{JSON.stringify(entry, null, 2)}</code>
            </pre>
          </td>
        </tr>
      )}
    </>
  );
}
