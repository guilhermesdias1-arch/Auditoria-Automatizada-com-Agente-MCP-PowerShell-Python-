import { Printer } from 'lucide-react';

interface TopBarProps {
  onPrintCase: () => void;
}

export function TopBar({ onPrintCase }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-[#f4f6f8]/92 backdrop-blur-md border-b border-[#dce1e8]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#topo"
          className="font-display text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e40af]"
        >
          Auditoria Lab
        </a>

        <nav
          aria-label="Seções principais"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4b5563]"
        >
          <a
            href="#arquitetura"
            className="hover:text-[#111827] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e40af]"
          >
            Arquitetura
          </a>
          <a
            href="#rotinas"
            className="hover:text-[#111827] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e40af]"
          >
            Rotinas
          </a>
          <a
            href="#logs"
            className="hover:text-[#111827] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e40af]"
          >
            Logs
          </a>
          <a
            href="#metricas"
            className="hover:text-[#111827] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e40af]"
          >
            Métricas
          </a>
          <a
            href="#case"
            className="hover:text-[#111827] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e40af]"
          >
            Case 1 Página
          </a>
        </nav>

        <button
          type="button"
          onClick={onPrintCase}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1e40af] hover:bg-[#1d4ed8] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e40af]"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          Imprimir Case
        </button>
      </div>
    </header>
  );
}
