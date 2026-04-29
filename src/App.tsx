import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShieldAlert, ShieldCheck, Mail, Link as LinkIcon, RefreshCw, Command, Info } from 'lucide-react';
import { analyzeContent } from './services/ai';
import { AnalysisResponse } from './types';
import AnalysisResult from './components/AnalysisResult';

export default function App() {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleAnalyze = async () => {
    if (!input.trim() || isAnalyzing) return;
    
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeContent(input);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clear = () => {
    setInput('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col overflow-x-hidden">
      {/* Top Navigation */}
      <nav className="h-16 border-b border-border flex items-center justify-between px-8 bg-surface/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-accent rounded flex items-center justify-center">
             <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white uppercase">PhishGuard <span className="text-accent underline underline-offset-4 decoration-2">AI</span></span>
          <span className="px-2 py-0.5 bg-accent/20 text-accent-light text-[10px] font-mono border border-accent/30 rounded uppercase tracking-wider">v3.0.1</span>
        </div>
        <div className="flex items-center space-x-6 text-sm font-medium">
          <span className="text-success flex items-center hidden sm:flex">
            <span className="w-2 h-2 bg-success rounded-full mr-2 animate-pulse"></span> 
            <span className="mono text-[10px] uppercase tracking-widest font-bold">Threat Intel: Ativo</span>
          </span>
          <button className="btn-secondary text-xs sm:text-sm">Banco de Dados</button>
          <button className="px-4 py-2 bg-accent text-white rounded-md font-semibold text-xs sm:text-sm">Upgrade</button>
        </div>
      </nav>

      {/* Main Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        {/* Input Area (Left/Main) */}
        <div className="lg:col-span-12 xl:col-span-7 border-r border-border p-6 sm:p-8 flex flex-col bg-bg">
          <header className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2 serif">Análise de Atividade Suspeita</h1>
            <p className="text-ink-muted leading-relaxed max-w-2xl">
              Cole cabeçalhos de e-mail, texto do corpo ou URLs suspeitas abaixo para mapeamento comportamental imediato e quantificação de ameaças.
            </p>
          </header>

          <div className="flex-1 flex flex-col space-y-6">
            {/* Example Chips */}
            {!result && !isAnalyzing && (
              <div className="flex flex-wrap items-center gap-3">
                 <span className="text-[10px] font-bold uppercase tracking-widest mono text-white/30 mr-2">Assinaturas Rápidas:</span>
                 {[
                   { label: "Banco Falso", text: "URGENTE: Sua conta foi bloqueada. Verifique aqui: http://secure-login-bank.xyz/verify-now" },
                   { label: "Fraude logística", text: "Sua entrega da Amazon está atrasada. Atualize seu endereço em 24h: https://amzn-tracking.net/pkg/12345" },
                   { label: "Fraude de Emprego", text: "Parabéns! Você foi selecionado para uma posição remota. Baixe o contrato: http://bit.ly/job-contract-99" }
                 ].map((chip, i) => (
                   <button
                      key={i}
                      onClick={() => setInput(chip.text)}
                      className="px-3 py-1.5 rounded border border-border text-[10px] font-bold mono text-ink-muted hover:bg-white/5 hover:text-white transition-all cursor-pointer"
                   >
                      {chip.label}
                   </button>
                 ))}
              </div>
            )}

              <div className="flex-1 pane rounded-lg p-6 relative flex flex-col shadow-inner">
              <div className="flex items-center gap-2 mb-4">
                 <Command className="w-4 h-4 text-white/30" />
                 <span className="text-[10px] font-bold mono text-white/30 uppercase tracking-widest">Buffer de Dados Brutos</span>
              </div>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="De: service@seguranca-notificacoes.com
Assunto: Ação Necessária: Sua sessão expira em breve..."
                className="flex-1 bg-transparent border-none resize-none focus:ring-0 text-white/80 font-mono text-sm leading-relaxed placeholder:text-white/10"
              />
              
              {isAnalyzing && (
                <div className="absolute inset-0 bg-surface/80 backdrop-blur-sm rounded-lg flex flex-col items-center justify-center space-y-4">
                   <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
                   <p className="text-sm font-bold mono text-accent animate-pulse tracking-widest uppercase">Executando Motores de Análise...</p>
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex space-x-2">
                  <button onClick={clear} className="p-3 bg-slate-800 rounded text-ink-muted hover:text-white transition-colors">
                     <RefreshCw className="w-5 h-5" />
                  </button>
                  <button className="p-3 bg-slate-800 rounded text-ink-muted hover:text-white transition-colors">
                     <LinkIcon className="w-5 h-5" />
                  </button>
                </div>
                <button 
                  onClick={handleAnalyze}
                  disabled={!input.trim() || isAnalyzing}
                  className="btn-primary w-full sm:w-auto"
                >
                  <span className="flex items-center gap-2 justify-center">
                    <Search className="w-4 h-4" />
                    Iniciar Mapeamento
                  </span>
                </button>
              </div>
            </div>

            {/* Quick Stats Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
               <div className="pane p-4 rounded bg-surface/30">
                  <span className="block text-[10px] text-ink-muted uppercase tracking-widest mb-1 mono">Latência do Motor</span>
                  <div className="text-white text-lg font-bold mono">142ms <span className="text-[10px] text-success">Otimizado</span></div>
               </div>
               <div className="pane p-4 rounded bg-surface/30">
                  <span className="block text-[10px] text-ink-muted uppercase tracking-widest mb-1 mono">Lista Global de Bloqueio</span>
                  <div className="text-white text-lg font-bold mono">SINCRONIZADO</div>
               </div>
               <div className="pane p-4 rounded bg-surface/30">
                  <span className="block text-[10px] text-ink-muted uppercase tracking-widest mb-1 mono">Raciocinador Profundo</span>
                  <div className="text-white text-lg font-bold mono">3.5 FLASH_P</div>
               </div>
            </div>
          </div>
        </div>

        {/* Results Pane (Right) */}
        <aside className="lg:col-span-12 xl:col-span-5 bg-surface/30 border-l border-border p-6 sm:p-8 flex flex-col overflow-y-auto">
          <AnimatePresence mode="wait">
            {!result && !isAnalyzing && (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center space-y-6 py-20"
              >
                <div className="w-24 h-24 bg-surface rounded-full border border-border flex items-center justify-center relative">
                   <ShieldAlert className="w-10 h-10 text-white/10" />
                   <div className="absolute inset-0 rounded-full border-2 border-accent/20 animate-ping" />
                </div>
                <div className="space-y-2">
                   <h3 className="text-xl font-bold text-white uppercase tracking-tight">Sistema em Espera</h3>
                   <p className="text-sm text-ink-muted max-w-xs mx-auto">Analise o conteúdo acima para popular os resultados de inteligência e mapeamento comportamental.</p>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 border-l-4 border-danger bg-danger/5 rounded-r"
              >
                <h3 className="text-danger font-bold text-sm uppercase mb-1">Falha Crítica</h3>
                <p className="text-xs text-ink-muted leading-relaxed">{error}</p>
              </motion.div>
            )}

            {result && (
              <div className="flex-1">
                <AnalysisResult analysis={result} />
              </div>
            )}
          </AnimatePresence>
        </aside>
      </main>

      {/* Footer Bar */}
      <footer className="h-12 sm:h-10 bg-surface border-t border-border flex flex-col sm:flex-row items-center px-8 justify-between text-[10px] text-ink-muted font-mono uppercase tracking-widest py-2 sm:py-0">
        <div>Motores de Busca: 14 Ativos / 0 Offline</div>
        <div className="flex space-x-6">
          <span className="hidden sm:inline">Sessão: 04m 12s</span>
          <span className="text-accent-light">Sistema criptografado via AES-256</span>
        </div>
      </footer>
    </div>
  );
}
