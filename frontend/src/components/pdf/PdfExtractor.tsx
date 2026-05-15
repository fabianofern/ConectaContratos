import React, { useState } from 'react';
import { FileText, Search, Download, CheckCircle, XCircle, Loader } from 'lucide-react';

import { ContractFile } from '../../types';

interface KeywordResult {
  keyword: string;
  found: boolean;
  occurrences: number;
  contextSnippets: string[];
}

interface PdfExtractorProps {
  files: ContractFile[];
  onDownload: (fileId: string, contractId: string) => Promise<void>;
}

export const PdfExtractor: React.FC<PdfExtractorProps> = ({ files, onDownload }) => {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  // ... resto do estado

  const [keywords, setKeywords] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<KeywordResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleLocalDownload = async (e: React.MouseEvent, fileId: string, contractId: string) => {
    e.stopPropagation();
    setIsDownloading(fileId);
    await onDownload(fileId, contractId);
    setIsDownloading(null);
  };


  const handleExtract = async (fileId: string) => {
    setIsExtracting(true);
    setError(null);
    setExtractedText(null);
    try {
      const response = await fetch(`/api/files/${fileId}/extract`, { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        setExtractedText(data.data.preview);
      } else {
        setError(data.error || 'Erro na extração');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor');
    }
    setIsExtracting(false);
  };

  const handleSearch = async (fileId: string) => {
    if (!keywords.trim()) return;
    setIsSearching(true);
    setError(null);
    try {
      const response = await fetch(`/api/files/${fileId}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: keywords.split(',').map(k => k.trim()) }),
      });
      const data = await response.json();
      if (data.success) {
        setSearchResults(data.data.results);
      } else {
        setError(data.error || 'Erro na busca');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor');
    }
    setIsSearching(false);
  };

  return (
    <div className="space-y-6">
      {/* Lista de arquivos */}
      <div className="grid gap-3">
        {files.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
             <p className="text-gray-500">Nenhum arquivo encontrado para este contrato.</p>
          </div>
        ) : (
          files.map(file => (
            <div 
              key={file.id} 
              className={`p-4 border rounded-xl cursor-pointer transition-all ${
                selectedFile === file.id ? 'border-blue-500 bg-blue-50 shadow-sm' : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
              onClick={() => {
                setSelectedFile(file.id);
                setExtractedText(file.extractedText ? file.extractedText.substring(0, 500) + '...' : null);
                setSearchResults([]);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${selectedFile === file.id ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{file.titulo}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">{file.tipoDocumento || 'Documento'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {file.downloaded ? (
                    <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                      <CheckCircle className="w-4 h-4" />
                      Baixado
                    </div>
                  ) : (
                    <button
                      onClick={(e) => handleLocalDownload(e, file.id, file.contractId)}
                      disabled={isDownloading === file.id}
                      className="flex items-center gap-1 bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                    >
                      {isDownloading === file.id ? <Loader className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                      Baixar PDF
                    </button>
                  )}

                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Ações para arquivo selecionado */}
      {selectedFile && (
        <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm space-y-6 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Análise de Documento</h3>
            <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full uppercase">ID: {selectedFile.substring(0, 8)}</span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Lado Esquerdo: Extração */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-widest">
                <FileText className="w-4 h-4 text-blue-500" />
                Extração de Texto
              </div>
              <p className="text-sm text-gray-500">Converta o PDF em texto pesquisável para análise automática.</p>
              <button
                onClick={() => handleExtract(selectedFile)}
                disabled={isExtracting}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-md shadow-blue-100"
              >
                {isExtracting ? <Loader className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                Extrair Texto do PDF
              </button>
            </div>

            {/* Lado Direito: Busca */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-700 uppercase tracking-widest">
                <Search className="w-4 h-4 text-indigo-500" />
                Busca de Itens
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="Ex: cimento, aço, brita, concreto"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
                <button
                  onClick={() => handleSearch(selectedFile)}
                  disabled={isSearching || !keywords.trim()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-md shadow-indigo-100"
                >
                  {isSearching ? <Loader className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  Buscar no Texto
                </button>
              </div>
            </div>
          </div>

          {/* Resultados da extração */}
          {extractedText && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <h4 className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-tighter">Prévia do Conteúdo</h4>
              <div className="bg-white p-4 rounded-lg border border-gray-200 max-h-48 overflow-y-auto">
                <pre className="text-xs text-gray-600 font-mono whitespace-pre-wrap">
                  {extractedText}
                </pre>
              </div>
            </div>
          )}

          {/* Resultados da busca */}
          {searchResults.length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="text-sm font-bold text-gray-700 uppercase tracking-tighter">Itens Identificados</h4>
              <div className="grid gap-3">
                {searchResults.map((result, idx) => (
                  <div 
                    key={idx} 
                    className={`p-4 rounded-xl border-l-4 ${result.found ? 'border-green-500 bg-green-50/50' : 'border-red-400 bg-red-50/50'}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {result.found ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )}
                        <span className="font-bold text-gray-900">{result.keyword}</span>
                      </div>
                      {result.found && (
                        <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                          {result.occurrences} {result.occurrences === 1 ? 'Encontro' : 'Encontros'}
                        </span>
                      )}
                    </div>
                    {result.found && result.contextSnippets.length > 0 && (
                      <div className="space-y-2 mt-3">
                        {result.contextSnippets.map((snippet, sIdx) => (
                          <div key={sIdx} className="bg-white/60 p-2 rounded border border-green-100 text-xs text-gray-600 italic leading-relaxed">
                            {snippet}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Erro */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium flex items-center gap-2">
              <XCircle className="w-5 h-5" />
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
