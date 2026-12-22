import { useState } from 'react';
import { ArrowDownRight, Play, ShieldCheck } from 'lucide-react';
import { LAB_CONTEXT } from '../data/auditLabData';

interface HeroSectionProps {
  totalManualMinutes: number;
  totalAutomatedSeconds: number;
  totalFindings: number;
  onRunAllRoutines: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_lab_topology_1797980725154.jpg';

export function HeroSection({
  totalManualMinutes,
  totalAutomatedSeconds,
  totalFindings,
  onRunAllRoutines,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const reductionPct = (
    ((totalManualMinutes * 60 - totalAutomatedSeconds) / (totalManualMinutes * 60)) *
    100
  ).toFixed(1);

  const autoMinutesPart = Math.floor(totalAutomatedSeconds / 60);
  const autoSecondsPart = totalAutomatedSeconds % 60;

  return (
    <section id="topo" className="no-print border-b border-[#dce1e8] bg-[#f4f6f8]">
      <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-12 lg:pt-16 lg:pb-14">
        {/* Split 2 colunas com alturas alinhadas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#4b5563] mb-4 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono font-medium text-[#1e40af]">{LAB_CONTEXT.classification}</span>
              <span aria-hidden="true">·</span>
              <span>Engenharia defensiva</span>
              <span aria-hidden="true">·</span>
              <span>Sem dados reais</span>
            </p>

            <h1 className="font-display text-[clamp(2.15rem,3.6vw,3.35rem)] leading-[1.08] tracking-[-0.025em] font-bold text-[#111827] text-balance mb-5">
              Auditoria automatizada de rede e segurança com servidores MCP
            </h1>

            <p className="text-[15.5px] leading-[1.65] text-[#4b5563] max-w-[58ch] mb-8">
              Arquitetura de laboratório para coletar evidências em switches, hosts e políticas de
              identidade via ferramentas Python e PowerShell em modo somente leitura, com controle
              determinístico de permissões e aprovação humana antes de ações ativas. A IA atua como
              alavanca de triagem e síntese — nunca como autoridade de acesso.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onRunAllRoutines}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1e40af] hover:bg-[#1d4ed8] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                Simular ciclo completo
              </button>

              <a
                href="#case"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#111827] border border-[#dce1e8] bg-white hover:bg-[#edf0f4] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
              >
                Ler case de 1 página
                <ArrowDownRight className="w-4 h-4 text-[#4b5563]" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-lg overflow-hidden border border-[#dce1e8] bg-[#e9edf2] min-h-[260px] flex items-center justify-center">
              {imgFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-center bg-gradient-to-br from-[#eef1f5] to-[#e2e7ee]">
                  <ShieldCheck className="w-10 h-10 text-[#1e40af]" aria-hidden="true" />
                  <p className="font-display text-base font-semibold text-[#111827]">
                    Topologia isolada de laboratório
                  </p>
                  <p className="text-xs font-mono text-[#4b5563]">
                    {LAB_CONTEXT.addressRanges}
                  </p>
                </div>
              ) : (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Ilustração isométrica de topologia isolada de laboratório com switches, servidores e nó de auditoria somente leitura"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>
        </div>

        {/* Faixa horizontal de 4 indicadores abaixo do split */}
        <div className="mt-12 pt-8 border-t border-[#dce1e8] grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xs font-medium text-[#64748b] mb-1">Tempo manual vs. lab</p>
            <p className="font-display text-2xl font-bold text-[#111827] tabular-nums">
              {totalManualMinutes} min → {autoMinutesPart}m {String(autoSecondsPart).padStart(2, '0')}s
            </p>
            <p className="text-xs text-[#4b5563] mt-1 tabular-nums">
              −{reductionPct.replace('.', ',')}% na coleta e validação
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748b] mb-1">Rotinas de auditoria</p>
            <p className="font-display text-2xl font-bold text-[#111827] tabular-nums">
              5 rotinas
            </p>
            <p className="text-xs text-[#4b5563] mt-1">
              Rede, VLAN/ACL, OS, portas e IAM
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748b] mb-1">Desvios mapeados</p>
            <p className="font-display text-2xl font-bold text-[#111827] tabular-nums">
              {totalFindings} desvios
            </p>
            <p className="text-xs text-[#4b5563] mt-1">
              Evidência sintética sem alteração
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748b] mb-1">Escopo de permissão</p>
            <p className="font-display text-2xl font-bold text-[#111827]">
              Somente leitura
            </p>
            <p className="text-xs text-[#4b5563] mt-1">
              1 gate humano para ação ativa
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
