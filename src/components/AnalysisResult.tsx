import { motion, AnimatePresence } from "motion/react";
import { Shield, AlertTriangle, CheckCircle, Info, ExternalLink, Globe, Brain, Zap } from "lucide-react";
import { AnalysisResponse, ThreatLevel } from "../types";
import ReactMarkdown from "react-markdown";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  analysis: AnalysisResponse;
}

const severityConfig = {
  [ThreatLevel.LOW]: { 
    color: "text-success", 
    bg: "bg-success/5", 
    border: "border-success",
    label: "Intenção Mínima"
  },
  [ThreatLevel.MEDIUM]: { 
    color: "text-accent-light", 
    bg: "bg-accent/5", 
    border: "border-indigo-500",
    label: "Atividade Suspeita"
  },
  [ThreatLevel.HIGH]: { 
    color: "text-warn", 
    bg: "bg-warn/5", 
    border: "border-amber-500",
    label: "Padrão Malicioso"
  },
  [ThreatLevel.CRITICAL]: { 
    color: "text-danger", 
    bg: "bg-danger/5", 
    border: "border-rose-600",
    label: "Ameaça Imediata"
  },
};

export default function AnalysisResult({ analysis }: Props) {
  const config = severityConfig[analysis.threatLevel];
  const score = analysis.threatLevel === ThreatLevel.LOW ? 12 : 
                analysis.threatLevel === ThreatLevel.MEDIUM ? 45 : 
                analysis.threatLevel === ThreatLevel.HIGH ? 78 : 94;

  const scoreColor = score > 80 ? "text-danger" : score > 50 ? "text-warn" : "text-success";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Avaliação de Ameaça</h2>
        <span className="text-[10px] text-ink-muted mono font-bold uppercase tracking-widest">ID_SCAN: #{Math.floor(Math.random() * 10000)}</span>
      </div>

      {/* Summary Card */}
      <div className={cn("p-4 border-l-4 rounded-r", config.border, config.bg)}>
        <h3 className={cn("font-bold text-sm uppercase mb-1", config.color)}>{config.label}: {analysis.summary}</h3>
        <p className="text-xs text-ink-muted leading-relaxed">
          {analysis.explanation}
        </p>
      </div>

      {/* Red Flags Staggered */}
      <div className="space-y-3">
        {analysis.redFlags.map((flag, i) => {
          const flagConfig = severityConfig[flag.severity];
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn("p-4 border-l-4 rounded-r", flagConfig.border, flagConfig.bg)}
            >
               <h3 className={cn("font-bold text-[10px] uppercase mb-1 tracking-widest mono", flagConfig.color)}>
                Padrão de {flag.type === 'psychological' ? 'Psicologia' : flag.type === 'technical' ? 'Técnica' : 'Visual'} Detectado
               </h3>
               <p className="text-xs text-ink-muted leading-relaxed">{flag.description}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Reputation Gauge (Score) */}
      <div className="mt-auto pt-8 border-t border-border">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm text-ink-muted mono uppercase tracking-widest">Pontuação de Risco Global</span>
          <span className={cn("text-4xl font-bold font-serif italic", scoreColor)}>{score}/100</span>
        </div>
        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex">
          <div className="h-full bg-success transition-all duration-1000 ease-out" style={{ width: `${Math.max(0, 100 - score)}%` }}></div>
          <div className="h-full bg-danger transition-all duration-1000 ease-out" style={{ width: `${score}%` }}></div>
        </div>
        
        {/* Recommendation Box */}
        <div className="mt-6 p-4 bg-accent/10 border border-accent/20 rounded text-center">
          <div className="text-[10px] uppercase font-bold mono text-accent-light tracking-widest mb-2 opacity-50">Conselho Operacional</div>
          <p className="text-xs text-accent-light font-medium italic">
            "{analysis.recommendation}"
          </p>
        </div>
      </div>

      {/* Domain reputation if available */}
      {analysis.domainAnalysis && analysis.domainAnalysis.length > 0 && (
        <div className="space-y-3 pt-6 border-t border-border">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-ink-muted mono">Mapeamento de Infraestrutura de Rede</h3>
            <div className="grid grid-cols-1 gap-3">
              {analysis.domainAnalysis.map((domain, i) => (
                <div key={i} className="pane p-3 rounded bg-surface/20">
                  <div className="flex justify-between items-center mb-2">
                    <span className="mono text-xs font-bold text-white">{domain.domain}</span>
                    <span className={cn("text-[8px] px-1.5 py-0.5 rounded font-bold mono", domain.score > 80 ? "bg-success/20 text-success" : "bg-danger/20 text-danger")}>
                       {(100 - domain.score)}% RISCO
                    </span>
                  </div>
                  <p className="text-[10px] text-ink-muted leading-tight">{domain.reputation}</p>
                </div>
              ))}
            </div>
        </div>
      )}
    </motion.div>
  );
}
