// author-tool/src/features/content/components/ChannelModelSelector.tsx
import { useCardNewsModels } from '@/features/card-news/hooks/useCardNews';

interface Props {
  type: 'text' | 'image';
  value: string;
  onChange: (modelId: string) => void;
  label?: string;
}

export function ChannelModelSelector({ type, value, onChange, label }: Props) {
  const { data: models } = useCardNewsModels();
  const list = models?.[type];
  if (!list) return null;

  return (
    <div className="flex items-center gap-1.5">
      {label && <span className="text-[10px] text-gray-400">{label}</span>}
      <select
        className="px-2 py-1 border border-gray-200 rounded text-[11px] bg-white"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {list.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label}
          </option>
        ))}
      </select>
    </div>
  );
}
