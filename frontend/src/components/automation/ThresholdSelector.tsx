import { Minus, Plus } from 'lucide-react';

interface ThresholdSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

export const ThresholdSelector = ({ value, onChange }: ThresholdSelectorProps) => {
  const decrease = () => {
    if (value > 1) onChange(value - 1);
  };

  const increase = () => {
    if (value < 10) onChange(value + 1);
  };

  return (
    <div className="flex items-center gap-3">
      <button 
        type="button"
        onClick={decrease}
        className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
      >
        <Minus className="w-4 h-4" />
      </button>
      
      <div className="w-12 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center font-bold text-lg text-slate-800">
        {value}
      </div>
      
      <button 
        type="button"
        onClick={increase}
        className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};
