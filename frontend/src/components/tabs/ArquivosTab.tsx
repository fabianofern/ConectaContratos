import { useState, useEffect } from 'react';
import { FileText, Database } from 'lucide-react';
import { PdfExtractor } from '../pdf/PdfExtractor';
import { SmartSearchPanel } from '../pdf/SmartSearchPanel';
import { ContractFile } from '../../types';

export const ArquivosTab = () => {
  const [files, setFiles] = useState<ContractFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFiles = async () => {

    setIsLoading(true);
    try {
      const response = await fetch('/api/files');
      const data = await response.json();
      if (data.success) {
        setFiles(data.data);
      }
    } catch (error) {
      console.error('Erro ao buscar arquivos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleDownloadFile = async (fileId: string, contractId: string) => {

    try {
      const response = await fetch(`/api/contracts/${contractId}/files/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileIds: [fileId] }),
      });
      const data = await response.json();
      if (data.success) {
        fetchFiles(); // Recarregar lista
      }
    } catch (error) {
      console.error('Erro ao baixar arquivo:', error);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-8 animate-in fade-in duration-500 min-h-[400px]">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-main">Gestão de Documentos</h2>
            <p className="text-xs text-text-muted">Acesse e analise os editais e contratos salvos</p>
          </div>
        </div>
        <button 
          onClick={fetchFiles}
          className="px-4 py-2 text-xs font-bold bg-gray-50 text-text-main border border-border rounded-lg hover:bg-gray-100 transition-all active:scale-95 flex items-center gap-2"
        >
          <div className={`${isLoading ? 'animate-spin' : ''}`}>🔄</div>
          Atualizar Lista
        </button>
      </div>

      <div className="mb-12">
        <SmartSearchPanel />
      </div>

      <div className="border-t border-border pt-8 mt-8">
        <h3 className="font-bold text-text-main mb-6 flex items-center gap-2">
          <Database className="w-5 h-5 text-text-muted" />
          Lista de PDFs Disponíveis
        </h3>

        {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <p className="mt-4 text-text-muted font-medium">Carregando sua biblioteca...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mb-6">
            <Database className="w-10 h-10 text-text-muted opacity-20" />
          </div>
          <h3 className="text-text-main font-bold text-lg">Biblioteca de Arquivos Vazia</h3>
          <p className="text-text-muted text-sm max-w-sm mt-2">
            Selecione contratos na aba de <strong>Consulta</strong> e clique em "Verificar PDFs" para listar os arquivos disponíveis.
          </p>
        </div>
      ) : (
        <PdfExtractor files={files} onDownload={handleDownloadFile} />
      )}
      </div>
    </div>
  );

};
