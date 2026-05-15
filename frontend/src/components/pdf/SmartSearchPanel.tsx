import { useState, useEffect } from 'react';
import { Search, Plus, Building2, Copy, FileText } from 'lucide-react';
import { Keyword, SearchResult } from '../../types';
import { keywordService, smartSearchService } from '../../services/keywordService';

export const SmartSearchPanel = () => {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [selectedKeywordId, setSelectedKeywordId] = useState<string>('');
  const [buscaLivre, setBuscaLivre] = useState<string>('');
  const [termosMarcados, setTermosMarcados] = useState<Record<string, boolean>>({});
  const [termosManuais, setTermosManuais] = useState<string[]>([]);
  
  const [showAddManual, setShowAddManual] = useState(false);
  const [novoTermoManual, setNovoTermoManual] = useState('');

  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[] | null>(null);

  useEffect(() => {
    keywordService.getKeywords().then(setKeywords).catch(console.error);
  }, []);

  const selectedKeyword = keywords.find(k => k.id === selectedKeywordId);

  // Marcar todos os termos por padrão ao selecionar uma palavra-chave
  useEffect(() => {
    if (selectedKeyword && selectedKeyword.terms) {
      const initialMarks: Record<string, boolean> = {};
      selectedKeyword.terms.forEach(t => {
        initialMarks[t.id] = true;
      });
      setTermosMarcados(initialMarks);
    }
  }, [selectedKeywordId]);

  const handleAddManualTerm = () => {
    if (novoTermoManual.trim()) {
      setTermosManuais(prev => [...prev, novoTermoManual.trim()]);
      setNovoTermoManual('');
      setShowAddManual(false);
    }
  };

  const handleSearch = async () => {
    if (!selectedKeywordId && !buscaLivre.trim()) {
      return alert('Preencha a Busca Livre ou selecione uma Palavra-Chave');
    }
    
    const termosIds = Object.keys(termosMarcados).filter(id => termosMarcados[id]);
    
    setIsSearching(true);
    try {
      const res = await smartSearchService.search({
        keywordId: selectedKeywordId || undefined,
        termosIds,
        buscaLivre,
        termosManuais
      });
      setResults(res);
    } catch (error) {
      console.error(error);
      alert('Erro ao realizar busca inteligente');
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopy = (contract: SearchResult) => {
    const data = `Contrato: ${contract.objeto}\nEmpresa: ${contract.empresa}\nCNPJ: ${contract.cnpj}\nValor: R$ ${contract.valorGlobal}`;
    navigator.clipboard.writeText(data);
    alert('Dados copiados!');
  };

  const canSearch = selectedKeywordId || buscaLivre.trim();

  return (
    <div className="space-y-8">
      {/* ÁREA DE BUSCA */}
      <div className="bg-gray-50 rounded-xl p-6 border border-border">
        <h3 className="font-bold text-text-main flex items-center gap-2 mb-4">
          <Search className="w-5 h-5 text-primary" /> 
          Busca Inteligente nos Documentos
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1">Busca Livre (opcional)</label>
              <input 
                type="text" 
                value={buscaLivre}
                onChange={e => setBuscaLivre(e.target.value)}
                placeholder="Ex: 'penalidades', 'garantia'..."
                className="w-full text-sm border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-muted uppercase mb-1">Palavra-Chave {buscaLivre.trim() ? '' : '*'}</label>
              <select 
                value={selectedKeywordId}
                onChange={e => setSelectedKeywordId(e.target.value)}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary bg-white"
              >
                <option value="">-- Selecione uma Palavra-Chave --</option>
                {keywords.map(kw => (
                  <option key={kw.id} value={kw.id}>{kw.nome}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white border border-border rounded-lg p-4 max-h-[250px] overflow-y-auto">
            <label className="block text-xs font-bold text-text-muted uppercase mb-2">Termos Relacionados</label>
            {!selectedKeyword ? (
              <p className="text-xs text-text-muted italic">Selecione uma palavra-chave ou use a Busca Livre.</p>
            ) : (
              <div className="space-y-2">
                {selectedKeyword.terms?.map(term => (
                  <label key={term.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded">
                    <input 
                      type="checkbox" 
                      checked={!!termosMarcados[term.id]}
                      onChange={e => setTermosMarcados(prev => ({...prev, [term.id]: e.target.checked}))}
                      className="rounded text-primary focus:ring-primary w-4 h-4"
                    />
                    {term.termo}
                  </label>
                ))}
                
                {termosManuais.map((term, idx) => (
                  <label key={idx} className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 p-1 rounded">
                    <input type="checkbox" checked={true} readOnly className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4" />
                    ⭐ {term}
                  </label>
                ))}

                <div className="pt-2 border-t border-border mt-2">
                  {showAddManual ? (
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        autoFocus
                        value={novoTermoManual}
                        onChange={e => setNovoTermoManual(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddManualTerm()}
                        className="flex-1 text-xs border rounded px-2 py-1 outline-none"
                        placeholder="Digite o termo"
                      />
                      <button onClick={handleAddManualTerm} className="text-xs bg-primary text-white px-2 rounded font-bold">Ok</button>
                      <button onClick={() => setShowAddManual(false)} className="text-xs bg-gray-200 px-2 rounded text-text-muted">Cancelar</button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setShowAddManual(true)}
                      className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
                    >
                      <Plus className="w-3 h-3" /> Adicionar termo manualmente
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button 
            onClick={handleSearch}
            disabled={!canSearch || isSearching}
            className={`px-6 py-2.5 rounded-lg font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${
              !canSearch ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-primary text-white hover:bg-primary/90 hover:shadow-md active:scale-95'
            }`}
          >
            {isSearching ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Search className="w-4 h-4" />}
            BUSCAR NOS DOCUMENTOS
          </button>
        </div>
      </div>

      {/* RESULTADOS DA BUSCA */}
      {results !== null && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900 text-xl tracking-tight">
              RESULTADOS DA BUSCA 
              <span className="ml-2 text-sm font-bold text-primary bg-primary/5 px-3 py-1 rounded-full">
                {results.length} contratos
              </span>
            </h3>
          </div>
          
          {results.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">Nenhum termo encontrado nos PDFs analisados.</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {results.map(res => (
                <div key={res.contractId} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <Building2 className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-lg leading-tight">
                          {res.empresa}
                        </h4>
                      </div>
                      <p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-relaxed">{res.objeto}</p>
                      
                      <div className="flex flex-wrap gap-y-2 gap-x-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">CNPJ</span>
                          <span className="text-sm font-bold text-slate-700">{res.cnpj}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor Global</span>
                          <span className="text-sm font-bold text-slate-900">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(res.valorGlobal)}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PNCP</span>
                          <span className="text-sm font-bold text-slate-700">{res.numeroControlePNCP}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vigência</span>
                          <span className="text-sm font-bold text-slate-700">{res.vigencia}</span>
                        </div>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleCopy(res)} 
                      className="p-3 bg-slate-50 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl border border-slate-100 transition-all active:scale-90" 
                      title="Copiar Dados"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-primary rounded-full" />
                      <h5 className="text-xs font-black text-slate-900 uppercase tracking-widest">Termos Detectados</h5>
                    </div>
                    
                    <div className="grid gap-4">
                      {res.produtosDetectados.map(prod => (
                        <div key={prod.palavraChave} className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-sm font-black text-slate-900">{prod.palavraChave}</span>
                            <span className="text-[10px] font-bold bg-white border border-slate-200 px-2 py-0.5 rounded-full text-slate-500 uppercase">
                              {prod.termosEncontrados.length} ocorrências
                            </span>
                          </div>
                          
                          <div className="grid gap-3">
                            {prod.termosEncontrados.slice(0, 3).map((termo, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm group/term">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="text-xs font-bold text-primary">"{termo.termo}"</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-slate-400 uppercase">Pág. {termo.pagina}</span>
                                    <a 
                                      href={`/api/files/contracts/${res.contractId}/view/${termo.arquivo}`} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="p-1 hover:bg-primary/10 rounded transition-colors"
                                      title="Abrir PDF nesta página"
                                    >
                                      <FileText className="w-3 h-3 text-primary" />
                                    </a>
                                  </div>
                                </div>
                                <p className="text-[11px] text-slate-500 italic leading-relaxed line-clamp-2">
                                  {termo.contexto}
                                </p>
                                <div className="mt-2 text-[9px] text-slate-300 font-medium truncate">
                                  Arquivo: {termo.arquivo}
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {prod.termosEncontrados.length > 3 && (
                            <button className="mt-3 text-[10px] font-black text-primary uppercase tracking-widest hover:underline px-1">
                              + Ver outras {prod.termosEncontrados.length - 3} ocorrências
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
