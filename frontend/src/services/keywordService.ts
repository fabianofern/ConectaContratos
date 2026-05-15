import { Keyword, KeywordTerm, SearchResult } from '../types';

export const keywordService = {
  // Keywords
  async getKeywords(): Promise<Keyword[]> {
    const response = await fetch('/api/keywords');
    const data = await response.json();
    return data.success ? data.data : [];
  },

  async createKeyword(nome: string): Promise<Keyword> {
    const response = await fetch('/api/keywords', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome }),
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  },

  async updateKeyword(id: string, nome: string): Promise<Keyword> {
    const response = await fetch(`/api/keywords/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome }),
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  },

  async deleteKeyword(id: string): Promise<void> {
    const response = await fetch(`/api/keywords/${id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
  },

  // Terms
  async getTerms(keywordId: string): Promise<KeywordTerm[]> {
    const response = await fetch(`/api/keywords/${keywordId}/terms`);
    const data = await response.json();
    return data.success ? data.data : [];
  },

  async createTerm(keywordId: string, termo: string): Promise<KeywordTerm> {
    const response = await fetch(`/api/keywords/${keywordId}/terms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ termo }),
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  },

  async updateTerm(termId: string, termo: string): Promise<KeywordTerm> {
    const response = await fetch(`/api/keywords/terms/${termId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ termo }),
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  },

  async deleteTerm(termId: string): Promise<void> {
    const response = await fetch(`/api/keywords/terms/${termId}`, { method: 'DELETE' });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
  }
};

export const smartSearchService = {
  async search(params: {
    keywordId?: string;
    termosIds?: string[];
    buscaLivre?: string;
    termosManuais?: string[];
  }): Promise<SearchResult[]> {
    const response = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    return data.data;
  }
};
