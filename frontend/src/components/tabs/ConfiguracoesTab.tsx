import { useState, useEffect } from 'react';
import { Settings, Plus, Edit2, Trash2 } from 'lucide-react';
import { Keyword } from '../../types';
import { keywordService } from '../../services/keywordService';

export const ConfiguracoesTab = () => {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [selectedKeywordId, setSelectedKeywordId] = useState<string | null>(null);
  
  const [newKeywordName, setNewKeywordName] = useState('');
  const [newTermName, setNewTermName] = useState('');
  
  const [editingKeyword, setEditingKeyword] = useState<{id: string, nome: string} | null>(null);
  const [editingTerm, setEditingTerm] = useState<{id: string, termo: string} | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const loadKeywords = async () => {
    setIsLoading(true);
    try {
      const data = await keywordService.getKeywords();
      setKeywords(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadKeywords();
  }, []);

  const handleAddKeyword = async () => {
    if (!newKeywordName.trim()) return;
    try {
      await keywordService.createKeyword(newKeywordName);
      setNewKeywordName('');
      loadKeywords();
    } catch (error) {
      alert('Erro ao criar palavra-chave');
    }
  };

  const handleEditKeyword = async () => {
    if (!editingKeyword || !editingKeyword.nome.trim()) return;
    try {
      await keywordService.updateKeyword(editingKeyword.id, editingKeyword.nome);
      setEditingKeyword(null);
      loadKeywords();
    } catch (error) {
      alert('Erro ao editar palavra-chave');
    }
  };

  const handleDeleteKeyword = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta palavra-chave e todos os seus termos?')) return;
    try {
      await keywordService.deleteKeyword(id);
      if (selectedKeywordId === id) setSelectedKeywordId(null);
      loadKeywords();
    } catch (error) {
      alert('Erro ao excluir palavra-chave');
    }
  };

  const handleAddTerm = async () => {
    if (!selectedKeywordId || !newTermName.trim()) return;
    try {
      await keywordService.createTerm(selectedKeywordId, newTermName);
      setNewTermName('');
      loadKeywords();
    } catch (error) {
      alert('Erro ao criar termo');
    }
  };

  const handleEditTerm = async () => {
    if (!editingTerm || !editingTerm.termo.trim()) return;
    try {
      await keywordService.updateTerm(editingTerm.id, editingTerm.termo);
      setEditingTerm(null);
      loadKeywords();
    } catch (error) {
      alert('Erro ao editar termo');
    }
  };

  const handleDeleteTerm = async (id: string) => {
    if (!confirm('Deseja realmente excluir este termo?')) return;
    try {
      await keywordService.deleteTerm(id);
      loadKeywords();
    } catch (error) {
      alert('Erro ao excluir termo');
    }
  };

  const selectedKeyword = keywords.find(k => k.id === selectedKeywordId);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-8 animate-in fade-in duration-500 min-h-[500px]">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/10 p-2 rounded-lg">
          <Settings className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-text-main">Configurações de Busca</h2>
          <p className="text-xs text-text-muted">Gerencie as palavras-chave e seus termos relacionados para a busca inteligente.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* PALAVRAS-CHAVE */}
        <div className="border border-border rounded-xl overflow-hidden flex flex-col h-[500px]">
          <div className="bg-gray-50 p-4 border-b border-border">
            <h3 className="font-bold text-sm text-text-main">PALAVRAS-CHAVE</h3>
          </div>
          
          <div className="p-4 border-b border-border bg-white flex gap-2">
            <input 
              type="text" 
              placeholder="Nova Palavra-Chave" 
              value={newKeywordName}
              onChange={e => setNewKeywordName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddKeyword()}
              className="flex-1 text-sm border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button 
              onClick={handleAddKeyword}
              className="bg-primary text-white p-2 rounded-lg hover:bg-primary/90 transition-colors"
              title="Adicionar"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-gray-50/30 p-2">
            {isLoading && keywords.length === 0 ? (
              <div className="text-center py-10 text-sm text-text-muted">Carregando...</div>
            ) : keywords.length === 0 ? (
              <div className="text-center py-10 text-sm text-text-muted">Nenhuma palavra-chave cadastrada.</div>
            ) : (
              <ul className="space-y-1">
                {keywords.map(kw => (
                  <li 
                    key={kw.id} 
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedKeywordId === kw.id 
                        ? 'border-primary bg-primary/5' 
                        : 'border-transparent hover:bg-white hover:border-border'
                    }`}
                    onClick={() => setSelectedKeywordId(kw.id)}
                  >
                    {editingKeyword?.id === kw.id ? (
                      <div className="flex items-center gap-2 flex-1 mr-2" onClick={e => e.stopPropagation()}>
                        <input 
                          autoFocus
                          value={editingKeyword.nome}
                          onChange={e => setEditingKeyword({...editingKeyword, nome: e.target.value})}
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleEditKeyword();
                            if (e.key === 'Escape') setEditingKeyword(null);
                          }}
                          className="flex-1 text-sm border rounded px-2 py-1 outline-none"
                        />
                        <button onClick={handleEditKeyword} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">Salvar</button>
                        <button onClick={() => setEditingKeyword(null)} className="text-xs bg-gray-100 px-2 py-1 rounded">Cancelar</button>
                      </div>
                    ) : (
                      <>
                        <span className="font-medium text-sm text-text-main flex-1">{kw.nome}</span>
                        <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                          <button 
                            onClick={() => setEditingKeyword({ id: kw.id, nome: kw.nome })}
                            className="p-1.5 text-text-muted hover:text-blue-600 hover:bg-blue-50 rounded"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteKeyword(kw.id)}
                            className="p-1.5 text-text-muted hover:text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* TERMOS RELACIONADOS */}
        <div className="border border-border rounded-xl overflow-hidden flex flex-col h-[500px]">
          <div className="bg-gray-50 p-4 border-b border-border">
            <h3 className="font-bold text-sm text-text-main">
              TERMOS RELACIONADOS {selectedKeyword ? `A: ${selectedKeyword.nome.toUpperCase()}` : ''}
            </h3>
          </div>
          
          {selectedKeyword ? (
            <>
              <div className="p-4 border-b border-border bg-white flex gap-2">
                <input 
                  type="text" 
                  placeholder="Novo Termo (ex: art. 96, caução)" 
                  value={newTermName}
                  onChange={e => setNewTermName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddTerm()}
                  className="flex-1 text-sm border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <button 
                  onClick={handleAddTerm}
                  className="bg-primary text-white p-2 rounded-lg hover:bg-primary/90 transition-colors"
                  title="Adicionar"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto bg-gray-50/30 p-2">
                {(!selectedKeyword.terms || selectedKeyword.terms.length === 0) ? (
                  <div className="text-center py-10 text-sm text-text-muted">Nenhum termo cadastrado para esta palavra.</div>
                ) : (
                  <ul className="space-y-1">
                    {selectedKeyword.terms.map(term => (
                      <li key={term.id} className="flex items-center justify-between p-3 rounded-lg border border-transparent hover:bg-white hover:border-border transition-colors">
                        {editingTerm?.id === term.id ? (
                          <div className="flex items-center gap-2 flex-1 mr-2">
                            <input 
                              autoFocus
                              value={editingTerm.termo}
                              onChange={e => setEditingTerm({...editingTerm, termo: e.target.value})}
                              onKeyDown={e => {
                                if (e.key === 'Enter') handleEditTerm();
                                if (e.key === 'Escape') setEditingTerm(null);
                              }}
                              className="flex-1 text-sm border rounded px-2 py-1 outline-none"
                            />
                            <button onClick={handleEditTerm} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">Salvar</button>
                            <button onClick={() => setEditingTerm(null)} className="text-xs bg-gray-100 px-2 py-1 rounded">Cancelar</button>
                          </div>
                        ) : (
                          <>
                            <span className="font-medium text-sm text-text-main flex-1">{term.termo}</span>
                            <div className="flex gap-1">
                              <button 
                                onClick={() => setEditingTerm({ id: term.id, termo: term.termo })}
                                className="p-1.5 text-text-muted hover:text-blue-600 hover:bg-blue-50 rounded"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteTerm(term.id)}
                                className="p-1.5 text-text-muted hover:text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50/50 p-6 text-center">
              <p className="text-sm text-text-muted">Selecione uma Palavra-Chave à esquerda para visualizar ou adicionar termos.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
