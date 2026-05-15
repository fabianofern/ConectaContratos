import { Request, Response, NextFunction } from 'express';

export const validateFilters = (req: Request, res: Response, next: NextFunction) => {
  const { valorMinimo, valorMaximo, dataInicial, dataFinal } = req.query;

  // Validar valores numéricos
  if (valorMinimo && isNaN(parseFloat(valorMinimo as string))) {
    return res.status(422).json({
      success: false,
      error: 'valorMinimo deve ser um número válido',
    });
  }

  if (valorMaximo && isNaN(parseFloat(valorMaximo as string))) {
    return res.status(422).json({
      success: false,
      error: 'valorMaximo deve ser um número válido',
    });
  }

  // Validar datas (formato AAAAMMDD esperado pela API PNCP)
  if (dataInicial && !/^\d{8}$/.test(dataInicial as string)) {
    return res.status(422).json({
      success: false,
      error: 'dataInicial deve estar no formato AAAAMMDD',
    });
  }

  if (dataFinal && !/^\d{8}$/.test(dataFinal as string)) {
    return res.status(422).json({
      success: false,
      error: 'dataFinal deve estar no formato AAAAMMDD',
    });
  }

  next();
};
