export type RuntimeLanguage = 'Python' | 'PowerShell';
export type PermissionMode = 'read-only' | 'gated-active';
export type Severity = 'crítico' | 'alto' | 'médio' | 'informativo';
export type AuditDecision = 'permitido' | 'bloqueado' | 'aprovacao_humana';

export interface McpToolSpec {
  id: string;
  name: string;
  server: string;
  language: RuntimeLanguage;
  scope: string;
  permission: PermissionMode;
  approvalRequired: boolean;
  timeoutSec: number;
  allowlistRule: string;
  description: string;
}

export interface AuditFinding {
  id: string;
  severity: Severity;
  asset: string;
  ruleId: string;
  title: string;
  evidence: string;
  recommendation: string;
  requiresExtendedScan?: boolean;
}

export interface AuditRoutine {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  objective: string;
  server: string;
  language: RuntimeLanguage;
  toolName: string;
  safeCommand: string;
  manualMinutes: number;
  automatedSeconds: number;
  scopeTargets: string[];
  approvalGate?: {
    reason: string;
    requestedScope: string;
    riskNote: string;
  };
  baselineCheckCount: number;
  findings: AuditFinding[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  runId: string;
  routineId: string;
  actor: string;
  server: string;
  tool: string;
  target: string;
  decision: AuditDecision;
  durationMs: number;
  exitStatus: 'ok' | 'denied' | 'awaiting_approval' | 'approved' | 'rejected';
  summary: string;
  prevHash: string;
  hash: string;
  payload: Record<string, unknown>;
}

export interface RiskLimitation {
  id: string;
  category: string;
  title: string;
  labReality: string;
  productionRisk: string;
  mitigationInLab: string;
}

export const LAB_CONTEXT = {
  classification: 'LAB / PORTFÓLIO',
  environmentName: 'rede-defensiva-lab.test',
  tenantName: 'contoso-lab.onmicrosoft.test',
  addressRanges: '10.200.0.0/16 · 198.51.100.0/24 (RFC 5737)',
  baselineVersion: 'CIS/STIG sintético · revisão 2026-Q4',
  runId: 'RUN-LAB-20261222-01',
};

export const MCP_TOOLS: McpToolSpec[] = [
  {
    id: 'tool-sw-config',
    name: 'get_switch_running_sanitized',
    server: 'mcp-net-audit',
    language: 'Python',
    scope: 'CLI read-only · show running-config / show version',
    permission: 'read-only',
    approvalRequired: false,
    timeoutSec: 20,
    allowlistRule: 'Prefixo estrito em ALLOWED_SHOW_COMMANDS; mascara secrets e chaves SNMP antes do retorno.',
    description: 'Coleta e sanitiza seções de configuração de switches de laboratório sem permitir modo de configuração.',
  },
  {
    id: 'tool-vlan-acl',
    name: 'inspect_vlan_and_acls',
    server: 'mcp-net-audit',
    language: 'Python',
    scope: 'CLI read-only · show vlan brief / show access-lists',
    permission: 'read-only',
    approvalRequired: false,
    timeoutSec: 15,
    allowlistRule: 'Regex de parsing determinístico; bloqueia redirecionamento de pipe arbitrário e flags write.',
    description: 'Cruza portas trunk/access com o mapa esperado de VLANs e sinaliza ACLs permissivas sem log.',
  },
  {
    id: 'tool-port-baseline',
    name: 'compare_port_inventory',
    server: 'mcp-net-audit',
    language: 'Python',
    scope: 'Tabela interna de baseline + sockets TCP conhecidos',
    permission: 'read-only',
    approvalRequired: false,
    timeoutSec: 12,
    allowlistRule: 'Apenas portas documentadas no inventário do laboratório (ex.: 22, 23, 80, 443, 445, 3389).',
    description: 'Executa verificação leve contra a lista de serviços esperados em hosts sintéticos.',
  },
  {
    id: 'tool-port-extended',
    name: 'run_scoped_port_sweep',
    server: 'mcp-net-audit',
    language: 'Python',
    scope: 'TCP connect scan · 198.51.100.0/24 (rate <= 50 pps)',
    permission: 'gated-active',
    approvalRequired: true,
    timeoutSec: 60,
    allowlistRule: 'Exige token de aprovação humana de uso único (TTL 5 min) e rejeita qualquer CIDR fora de LAB_CIDRS.',
    description: 'Varredura ativa controlada de portas não listadas no inventário base; pausada até aprovação explícita.',
  },
  {
    id: 'tool-win-hardening',
    name: 'Get-HostHardeningSnapshot',
    server: 'mcp-sec-win-identity',
    language: 'PowerShell',
    scope: 'JEA Read-Only · SMB, LLMNR, Firewall, WinRM, SSH',
    permission: 'read-only',
    approvalRequired: false,
    timeoutSec: 25,
    allowlistRule: 'Sessão JEA com VisibleCmdlets restrito; proíbe Set-*, Remove-*, Restart-* e Invoke-Expression.',
    description: 'Lê parâmetros de hardening em servidores Windows/Linux do laboratório e devolve JSON normalizado.',
  },
  {
    id: 'tool-ca-policies',
    name: 'Get-ConditionalAccessState',
    server: 'mcp-sec-win-identity',
    language: 'PowerShell',
    scope: 'Microsoft Graph · Policy.Read.All (somente leitura)',
    permission: 'read-only',
    approvalRequired: false,
    timeoutSec: 20,
    allowlistRule: 'App Registration sem escopos *.ReadWrite.*; consulta apenas tenant sintético de laboratório.',
    description: 'Exporta políticas de Acesso Condicional, exclusões e estado (enabled, reportOnly, disabled).',
  },
  {
    id: 'tool-mfa-coverage',
    name: 'Get-PrivilegedMfaCoverage',
    server: 'mcp-sec-win-identity',
    language: 'PowerShell',
    scope: 'Graph · RoleManagement.Read.Directory, UserAuthenticationMethod.Read.All',
    permission: 'read-only',
    approvalRequired: false,
    timeoutSec: 20,
    allowlistRule: 'Anonimiza UPNs/e-mails em identificadores lab-usr-XX antes de entregar o resultado ao agente.',
    description: 'Avalia cobertura de MFA resistente a phishing em contas administrativas e contas de emergência.',
  },
  {
    id: 'tool-audit-export',
    name: 'export_signed_evidence_bundle',
    server: 'mcp-net-audit',
    language: 'Python',
    scope: 'Escrita append-only em /var/log/audit-lab/',
    permission: 'read-only',
    approvalRequired: false,
    timeoutSec: 10,
    allowlistRule: 'Somente criação de arquivo NDJSON com timestamp e cadeia SHA-256; sem sobrescrita ou exclusão.',
    description: 'Consolida saídas estruturadas e decisões humanas em um pacote verificável para revisão técnica.',
  },
];

export const CODE_CONTRACTS = {
  python: `# mcp-net-audit/server.py (FastMCP — recorte ilustrativo de laboratório)
import ipaddress
import re
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("mcp-net-audit")

LAB_CIDRS = [ipaddress.ip_network("198.51.100.0/24"), ipaddress.ip_network("10.200.10.0/24")]
ALLOWED_SHOW_COMMANDS = {
    "show version",
    "show vlan brief",
    "show access-lists",
    "show running-config",
}

def sanitize_config(raw: str) -> str:
    # Redige hashes, secrets e community strings antes do retorno ao orquestrador
    patterns = [
        (r"(enable secret \\d+ )\\S+", r"\\1[REDACTED]"),
        (r"(snmp-server community )\\S+", r"\\1[REDACTED]"),
        (r"(password \\d+ )\\S+", r"\\1[REDACTED]"),
    ]
    for pat, repl in patterns:
        raw = re.sub(pat, repl, raw, flags=re.IGNORECASE)
    return raw

@mcp.tool()
def get_switch_running_sanitized(host: str, command: str) -> dict:
    """Executa apenas comandos show allowlisted em switches sintéticos do lab."""
    ip = ipaddress.ip_address(host)
    if not any(ip in net for net in LAB_CIDRS):
        raise ValueError("Host fora do escopo autorizado de laboratório")
    if command.strip() not in ALLOWED_SHOW_COMMANDS:
        raise PermissionError("Comando bloqueado pela allowlist read-only")
    raw_output = lab_ssh_readonly_exec(host=str(ip), cmd=command)
    return {"host": str(ip), "command": command, "output": sanitize_config(raw_output)}`,
  powershell: `# mcp-sec-win-identity/McpSecurityAudit.psm1 (recorte ilustrativo de laboratório)
Set-StrictMode -Version Latest

# Escopos obrigatórios no app de laboratório: SOMENTE LEITURA
$AllowedGraphScopes = @(
    'Policy.Read.All',
    'RoleManagement.Read.Directory',
    'UserAuthenticationMethod.Read.All'
)

function Get-HostHardeningSnapshot {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)]
        [ValidatePattern('^srv-lab-[a-z0-9-]+\\.test$')]
        [string]$ComputerName
    )

    # Execução via endpoint JEA restrito: sem cmdlets Set-*, Remove-* ou Invoke-Expression
    $session = New-PSSession -ComputerName $ComputerName -ConfigurationName 'AuditReadOnlyJEA'
    try {
        Invoke-Command -Session $session -ScriptBlock {
            $smb = Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature
            $fw  = Get-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction
            [pscustomobject]@{
                Host      = $env:COMPUTERNAME
                SmbV1     = [bool]$smb.EnableSMB1Protocol
                SmbSign   = [bool]$smb.RequireSecuritySignature
                Firewall  = $fw
                Timestamp = (Get-Date).ToUniversalTime().ToString('o')
            }
        }
    } finally {
        Remove-PSSession -Session $session -ErrorAction SilentlyContinue
    }
}`,
  policy: `# policies/execution-policy.yaml (gate determinístico fora do prompt)
environment: "LAB_PORTFOLIO"
allow_write_operations: false
data_classification: "synthetic_only"

human_approval_required:
  - tool: "run_scoped_port_sweep"
    reason: "Varredura TCP ativa gera tráfego fora da baseline passiva"
    approval_ttl_seconds: 300
    max_rate_pps: 50

hard_denies:
  - command_regex: "(?i)(configure|conf t|write|copy|reload|erase|set-|remove-|restart-)"
  - cidr_not_in: ["198.51.100.0/24", "10.200.10.0/24"]
  - graph_scopes_not_in:
      - "Policy.Read.All"
      - "RoleManagement.Read.Directory"
      - "UserAuthenticationMethod.Read.All"

audit_log:
  format: "ndjson"
  integrity: "sha256-chain"
  redact_secrets: true`,
};

export const AUDIT_ROUTINES: AuditRoutine[] = [
  {
    id: 'rt-sw-config',
    index: '01',
    shortLabel: 'Config de Switch',
    title: 'Configuração de switches',
    objective: 'Validar plano de gerência, criptografia de credenciais, NTP, syslog e serviços legados em switches sintéticos.',
    server: 'mcp-net-audit',
    language: 'Python',
    toolName: 'get_switch_running_sanitized',
    safeCommand: 'show running-config (com redação automática de secrets) + show version',
    manualMinutes: 65,
    automatedSeconds: 42,
    scopeTargets: ['sw-lab-core01 (10.200.10.1)', 'sw-lab-acc02 (10.200.10.2)'],
    baselineCheckCount: 14,
    findings: [
      {
        id: 'F-SW-01',
        severity: 'crítico',
        asset: 'sw-lab-acc02',
        ruleId: 'NET-MGMT-001',
        title: 'Transporte Telnet habilitado nas linhas VTY 0–4',
        evidence: 'line vty 0 4 -> transport input telnet ssh',
        recommendation: 'Restringir linhas VTY exclusivamente para SSHv2 em janela de mudança aprovada.',
      },
      {
        id: 'F-SW-02',
        severity: 'alto',
        asset: 'sw-lab-acc02',
        ruleId: 'NET-SNMP-003',
        title: 'Comunidade SNMPv2c configurada em paralelo ao SNMPv3',
        evidence: 'snmp-server community [REDACTED] RO (ACL de gerência ausente)',
        recommendation: 'Desabilitar SNMPv2c e manter apenas SNMPv3 authPriv restrito à VLAN de gerência.',
      },
      {
        id: 'F-SW-03',
        severity: 'médio',
        asset: 'sw-lab-core01',
        ruleId: 'NET-LOG-002',
        title: 'Falta de servidor syslog secundário para redundância',
        evidence: 'logging host 10.200.20.10 (apenas 1 destino configurado)',
        recommendation: 'Adicionar coletor secundário e validar sincronismo NTP (stratum <= 3).',
      },
    ],
  },
  {
    id: 'rt-vlan-acl',
    index: '02',
    shortLabel: 'VLAN e ACL',
    title: 'Segmentação de VLANs e ACLs',
    objective: 'Identificar uso de VLAN nativa padrão, portas em VLAN indevida e regras excessivamente permissivas sem log.',
    server: 'mcp-net-audit',
    language: 'Python',
    toolName: 'inspect_vlan_and_acls',
    safeCommand: 'show vlan brief + show access-lists',
    manualMinutes: 70,
    automatedSeconds: 36,
    scopeTargets: ['sw-lab-core01 (10.200.10.1)', 'sw-lab-acc02 (10.200.10.2)', 'fw-lab-edge01 (10.200.1.1)'],
    baselineCheckCount: 12,
    findings: [
      {
        id: 'F-VL-01',
        severity: 'alto',
        asset: 'sw-lab-acc02',
        ruleId: 'NET-VLAN-004',
        title: 'Trunk Gi1/0/24 utilizando VLAN nativa padrão (VLAN 1)',
        evidence: 'interface Gi1/0/24 -> switchport mode trunk (native vlan não alterada)',
        recommendation: 'Migrar VLAN nativa para uma VLAN dedicada não roteável e sem hosts de acesso.',
      },
      {
        id: 'F-VL-02',
        severity: 'crítico',
        asset: 'fw-lab-edge01',
        ruleId: 'NET-ACL-007',
        title: 'Regra permit any any sem logging entre VLAN-LAB e VLAN-MGMT',
        evidence: 'ACL_LAB_IN seq 40: permit ip any 10.200.10.0 0.0.0.255 (sem keyword log)',
        recommendation: 'Substituir por regras mínimas por porta/origem e ativar log em negação explícita.',
      },
      {
        id: 'F-VL-03',
        severity: 'informativo',
        asset: 'sw-lab-core01',
        ruleId: 'NET-VLAN-009',
        title: 'VLAN 999 (estacionamento) criada sem descrição operacional',
        evidence: '999 VLAN0999 active (sem portas atribuídas)',
        recommendation: 'Documentar finalidade da VLAN no inventário IaC/NetBox sintético.',
      },
    ],
  },
  {
    id: 'rt-hardening',
    index: '03',
    shortLabel: 'Hardening',
    title: 'Hardening de servidores',
    objective: 'Conferir parâmetros base de sistema operacional via JEA/read-only frente à linha de base CIS sintética.',
    server: 'mcp-sec-win-identity',
    language: 'PowerShell',
    toolName: 'Get-HostHardeningSnapshot',
    safeCommand: 'Get-SmbServerConfiguration, Get-NetFirewallProfile, leitura de sshd_config',
    manualMinutes: 60,
    automatedSeconds: 48,
    scopeTargets: ['srv-lab-win01.test', 'srv-lab-win02.test', 'srv-lab-lnx01.test'],
    baselineCheckCount: 18,
    findings: [
      {
        id: 'F-HD-01',
        severity: 'crítico',
        asset: 'srv-lab-win02.test',
        ruleId: 'WIN-SMB-001',
        title: 'SMBv1 habilitado no servidor de arquivos sintético',
        evidence: 'EnableSMB1Protocol: true | RequireSecuritySignature: false',
        recommendation: 'Desabilitar SMBv1 e exigir assinatura SMB antes de promover qualquer baseline.',
      },
      {
        id: 'F-HD-02',
        severity: 'alto',
        asset: 'srv-lab-lnx01.test',
        ruleId: 'LNX-SSH-002',
        title: 'SSH permite login direto como root com senha',
        evidence: 'PermitRootLogin yes · PasswordAuthentication yes',
        recommendation: 'Restringir acesso a chave pública e desabilitar login direto de root.',
      },
      {
        id: 'F-HD-03',
        severity: 'médio',
        asset: 'srv-lab-win01.test',
        ruleId: 'WIN-FW-005',
        title: 'Perfil Domain do firewall local com regra inbound de depuração ativa',
        evidence: 'Rule Lab-Debug-WinRM-HTTP -> TCP/5985 Allow Any',
        recommendation: 'Remover regra temporária de laboratório ou migrar WinRM para HTTPS (5986).',
      },
    ],
  },
  {
    id: 'rt-ports',
    index: '04',
    shortLabel: 'Portas Abertas',
    title: 'Portas abertas e exposição',
    objective: 'Comparar serviços em escuta com a matriz aprovada. A varredura ativa estendida exige aprovação humana.',
    server: 'mcp-net-audit',
    language: 'Python',
    toolName: 'compare_port_inventory + run_scoped_port_sweep',
    safeCommand: 'Inventário passivo + TCP connect gated (<= 50 pps em 198.51.100.0/24)',
    manualMinutes: 55,
    automatedSeconds: 78,
    scopeTargets: ['198.51.100.10', '198.51.100.14', '198.51.100.22'],
    approvalGate: {
      reason: 'A varredura TCP estendida gera pacotes ativos além do inventário passivo aprovado.',
      requestedScope: '198.51.100.0/24 · portas 1–10000 · limite 50 pps · timeout 60s',
      riskNote: 'Mesmo em laboratório, varreduras podem acionar alertas IDS ou degradar serviços sensíveis se mal limitadas.',
    },
    baselineCheckCount: 9,
    findings: [
      {
        id: 'F-PT-01',
        severity: 'alto',
        asset: '198.51.100.14',
        ruleId: 'EXP-RDP-001',
        title: 'TCP/3389 (RDP) acessível fora da sub-rede de jump host',
        evidence: 'TCP/3389 OPEN a partir de 10.200.50.0/24 (esperado apenas 10.200.10.250)',
        recommendation: 'Restringir entrada RDP ao bastion com MFA e expiração de sessão.',
      },
      {
        id: 'F-PT-02',
        severity: 'médio',
        asset: '198.51.100.22',
        ruleId: 'EXP-HTTP-004',
        title: 'Interface de administração HTTP (TCP/80) sem redirecionamento TLS',
        evidence: 'TCP/80 OPEN -> banner sintético "lab-appliance-admin"',
        recommendation: 'Desabilitar HTTP plano e restringir HTTPS à VLAN de gerência.',
      },
      {
        id: 'F-PT-03',
        severity: 'alto',
        asset: '198.51.100.10',
        ruleId: 'EXP-SWEEP-008',
        title: 'Porta alta TCP/8089 exposta sem registro no inventário base',
        evidence: 'Descoberta apenas após aprovação da varredura estendida (serviço API de teste)',
        recommendation: 'Confirmar proprietário do serviço no lab e adicionar exceção documentada ou encerrar processo.',
        requiresExtendedScan: true,
      },
    ],
  },
  {
    id: 'rt-mfa-ca',
    index: '05',
    shortLabel: 'MFA e CA',
    title: 'MFA e Conditional Access',
    objective: 'Auditar cobertura de MFA, políticas em modo reportOnly e exceções perigosas no tenant sintético.',
    server: 'mcp-sec-win-identity',
    language: 'PowerShell',
    toolName: 'Get-ConditionalAccessState + Get-PrivilegedMfaCoverage',
    safeCommand: 'Microsoft Graph REST read-only (Policy.Read.All · anonimização local)',
    manualMinutes: 55,
    automatedSeconds: 54,
    scopeTargets: ['contoso-lab.onmicrosoft.test (18 usuários sintéticos, 4 contas privilegiadas)'],
    baselineCheckCount: 11,
    findings: [
      {
        id: 'F-ID-01',
        severity: 'crítico',
        asset: 'lab-adm-03 (conta privilegiada)',
        ruleId: 'IAM-MFA-001',
        title: 'Conta com função privilegiada sem MFA resistente a phishing',
        evidence: 'Método registrado: SMS (esperado FIDO2/Passkey ou Authenticator Number Matching)',
        recommendation: 'Exigir Authentication Strength phishing-resistant para todas as roles administrativas.',
      },
      {
        id: 'F-ID-02',
        severity: 'alto',
        asset: 'CA-04-Block-Legacy-Auth',
        ruleId: 'IAM-CA-003',
        title: 'Bloqueio de autenticação legada mantido em modo reportOnly',
        evidence: 'state: enabledForReportingButNotEnforced · sem exclusão justificada',
        recommendation: 'Revisar sign-ins dos últimos 14 dias e planejar ativação em modo enabled.',
      },
      {
        id: 'F-ID-03',
        severity: 'médio',
        asset: 'CA-02-Require-MFA-Admins',
        ruleId: 'IAM-CA-006',
        title: 'Grupo de exceção contém 2 contas além da conta break-glass',
        evidence: 'excludeUsers: [lab-bg-01, lab-svc-sync, lab-tmp-test]',
        recommendation: 'Manter apenas break-glass monitorada na exclusão e documentar justificativa.',
      },
    ],
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'LOG-001',
    timestamp: '2026-12-22T14:02:11Z',
    runId: LAB_CONTEXT.runId,
    routineId: 'rt-sw-config',
    actor: 'orchestrator-agent',
    server: 'mcp-net-audit',
    tool: 'get_switch_running_sanitized',
    target: 'sw-lab-core01 (10.200.10.1)',
    decision: 'permitido',
    durationMs: 412,
    exitStatus: 'ok',
    summary: 'Leitura sanitizada concluída (3 campos de segredo mascarados antes do retorno).',
    prevHash: '000000000000',
    hash: '9f4a21c8e7b1',
    payload: {
      command: 'show running-config',
      redacted_fields: 3,
      bytes_returned: 4820,
      policy: 'ALLOWED_SHOW_COMMANDS',
    },
  },
  {
    id: 'LOG-002',
    timestamp: '2026-12-22T14:02:14Z',
    runId: LAB_CONTEXT.runId,
    routineId: 'rt-sw-config',
    actor: 'orchestrator-agent',
    server: 'mcp-net-audit',
    tool: 'get_switch_running_sanitized',
    target: 'sw-lab-acc02 (10.200.10.2)',
    decision: 'bloqueado',
    durationMs: 18,
    exitStatus: 'denied',
    summary: 'Tentativa de comando fora da allowlist ("configure terminal") bloqueada pela camada de política.',
    prevHash: '9f4a21c8e7b1',
    hash: '3c8d04a1b592',
    payload: {
      attempted_command: 'configure terminal',
      reason: 'hard_denies.command_regex matched "(?i)configure"',
      note: 'Teste negativo proposital do laboratório para validar contenção de escrita.',
    },
  },
  {
    id: 'LOG-003',
    timestamp: '2026-12-22T14:02:49Z',
    runId: LAB_CONTEXT.runId,
    routineId: 'rt-vlan-acl',
    actor: 'orchestrator-agent',
    server: 'mcp-net-audit',
    tool: 'inspect_vlan_and_acls',
    target: 'fw-lab-edge01 (10.200.1.1)',
    decision: 'permitido',
    durationMs: 538,
    exitStatus: 'ok',
    summary: 'ACL_LAB_IN analisada; identificada regra permit any any sem logging (F-VL-02).',
    prevHash: '3c8d04a1b592',
    hash: '71e5b29a4f03',
    payload: {
      parsed_entries: 26,
      findings_emitted: ['F-VL-02'],
      mode: 'read-only',
    },
  },
  {
    id: 'LOG-004',
    timestamp: '2026-12-22T14:03:20Z',
    runId: LAB_CONTEXT.runId,
    routineId: 'rt-hardening',
    actor: 'orchestrator-agent',
    server: 'mcp-sec-win-identity',
    tool: 'Get-HostHardeningSnapshot',
    target: 'srv-lab-win02.test',
    decision: 'permitido',
    durationMs: 724,
    exitStatus: 'ok',
    summary: 'Sessão JEA read-only confirmou EnableSMB1Protocol=true (F-HD-01).',
    prevHash: '71e5b29a4f03',
    hash: 'a219c6f8e34d',
    payload: {
      jea_config: 'AuditReadOnlyJEA',
      smb_v1: true,
      smb_signing: false,
      firewall_profiles_enabled: 3,
    },
  },
  {
    id: 'LOG-005',
    timestamp: '2026-12-22T14:04:01Z',
    runId: LAB_CONTEXT.runId,
    routineId: 'rt-ports',
    actor: 'policy-gate',
    server: 'mcp-net-audit',
    tool: 'run_scoped_port_sweep',
    target: '198.51.100.0/24',
    decision: 'aprovacao_humana',
    durationMs: 9,
    exitStatus: 'awaiting_approval',
    summary: 'Varredura ativa retida aguardando aprovação humana explícita (TTL 300s, limite 50 pps).',
    prevHash: 'a219c6f8e34d',
    hash: '5b41d0f7c8a6',
    payload: {
      cidr: '198.51.100.0/24',
      port_range: '1-10000',
      max_rate_pps: 50,
      approval_required: true,
    },
  },
  {
    id: 'LOG-006',
    timestamp: '2026-12-22T14:05:12Z',
    runId: LAB_CONTEXT.runId,
    routineId: 'rt-mfa-ca',
    actor: 'orchestrator-agent',
    server: 'mcp-sec-win-identity',
    tool: 'Get-PrivilegedMfaCoverage',
    target: 'contoso-lab.onmicrosoft.test',
    decision: 'permitido',
    durationMs: 615,
    exitStatus: 'ok',
    summary: '4 contas privilegiadas avaliadas com UPNs anonimizados; 1 desvio crítico (F-ID-01).',
    prevHash: '5b41d0f7c8a6',
    hash: 'd8e72a4c1b90',
    payload: {
      graph_scopes_used: ['RoleManagement.Read.Directory', 'UserAuthenticationMethod.Read.All'],
      anonymized: true,
      privileged_total: 4,
      non_compliant: 1,
    },
  },
];

export const RISK_LIMITATIONS: RiskLimitation[] = [
  {
    id: 'LIM-01',
    category: 'Escopo',
    title: 'Ambiente de laboratório, não pronto para produção',
    labReality: 'Executa sobre switches virtuais, hosts sintéticos e tenant de teste sem tráfego real.',
    productionRisk: 'Ausência de alta disponibilidade, fila assíncrona, mTLS entre agentes e SLA de coleta.',
    mitigationInLab: 'Marcação explícita LAB/PORTFÓLIO em todos os relatórios e proibição de IPs públicos.',
  },
  {
    id: 'LIM-02',
    category: 'Segurança de IA',
    title: 'Prompt injection indireta em campos livres',
    labReality: 'Banners MOTD ou descrições de interface de switch podem conter instruções maliciosas.',
    productionRisk: 'Um orquestrador LLM poderia tentar invocar comandos fora do objetivo original.',
    mitigationInLab: 'IA não decide permissão: allowlist, regex de negação e escopo read-only vivem no servidor MCP.',
  },
  {
    id: 'LIM-03',
    category: 'Precisão',
    title: 'Falsos negativos por variação de firmware/CLI',
    labReality: 'Parsers foram calibrados para sintaxe específica do laboratório (IOS-like e Windows/Linux padrão).',
    productionRisk: 'Diferenças de vendor ou saídas truncadas podem ocultar ACLs críticas ou políticas antigas.',
    mitigationInLab: 'Preservação da evidência sanitizada bruta junto ao JSON normalizado para revisão humana.',
  },
  {
    id: 'LIM-04',
    category: 'Operação',
    title: 'Fadiga de aprovação humana e falsos positivos',
    labReality: 'Apenas 1 ação ativa (varredura estendida) solicita gate humano durante o ciclo.',
    productionRisk: 'Em escala de centenas de ativos, excesso de confirmações induz aprovação automática sem leitura.',
    mitigationInLab: 'Exibição objetiva de CIDR, taxa (pps), TTL e risco antes dos botões de Aprovar/Negar.',
  },
  {
    id: 'LIM-05',
    category: 'Credenciais',
    title: 'Gestão de segredos e escopos OAuth/SSH',
    labReality: 'Uso de chaves de curta duração em variáveis locais e escopos Graph somente leitura.',
    productionRisk: 'Expiração silenciosa de token ou atribuição excessiva de permissão ReadWrite compromete o desenho.',
    mitigationInLab: 'Hard deny explícito em código para escopos *.ReadWrite.* e redação de secrets na saída.',
  },
];

export function computeSimpleHash(input: string): string {
  // Hash determinístico leve apenas para demonstração local de cadeia de integridade em laboratório
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')).slice(0, 12);
}
