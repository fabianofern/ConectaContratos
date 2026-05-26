import { Keyword, KeywordTerm } from '@prisma/client';

export class ThresholdService {
  /**
   * Avalia se o texto do PDF atinge o threshold para a palavra-chave informada
   */
  evaluate(
    pdfText: string,
    keyword: Keyword & { terms: KeywordTerm[] },
    threshold: number,
    criarSePalavraDireta: boolean
  ): {
    match: boolean;
    reason: 'DIRETA' | 'THRESHOLD' | 'NENHUM';
    termosEncontrados: string[];
    termosTotal: number;
  } {
    const textLower = pdfText.toLowerCase();
    
    // 1. Procura direta
    if (criarSePalavraDireta && keyword.nome) {
      if (textLower.includes(keyword.nome.toLowerCase())) {
        return {
          match: true,
          reason: 'DIRETA',
          termosEncontrados: [keyword.nome],
          termosTotal: keyword.terms?.length || 0,
        };
      }
    }

    // 2. Procura por termos relacionados
    if (!keyword.terms || keyword.terms.length === 0) {
      return {
        match: false,
        reason: 'NENHUM',
        termosEncontrados: [],
        termosTotal: 0,
      };
    }

    const termosEncontrados: string[] = [];
    
    for (const term of keyword.terms) {
      if (textLower.includes(term.termo.toLowerCase())) {
        termosEncontrados.push(term.termo);
      }
    }

    if (termosEncontrados.length >= threshold) {
      return {
        match: true,
        reason: 'THRESHOLD',
        termosEncontrados,
        termosTotal: keyword.terms.length,
      };
    }

    return {
      match: false,
      reason: 'NENHUM',
      termosEncontrados,
      termosTotal: keyword.terms.length,
    };
  }
}
