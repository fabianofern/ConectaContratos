export function useToast() {
  const toastFn = (options: any) => {
    const title = typeof options === 'string' ? options : (options.title || 'Alerta');
    const description = options && options.description ? options.description : '';
    alert(`${title}${description ? '\n' + description : ''}`);
  };

  toastFn.success = (msg: string) => alert(`Sucesso:\n${msg}`);
  toastFn.error = (msg: string) => alert(`Erro:\n${msg}`);

  // Permite desestruturação const { toast } = useToast()
  (toastFn as any).toast = toastFn;

  return toastFn as any;
}
