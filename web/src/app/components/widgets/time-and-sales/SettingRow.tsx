import type React from 'react';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Switch } from '~/components/ui/switch';

interface SettingRowProps {
  id: string;
  label: string;
  value: number;
  active: boolean;
  onValueChange: (value: number) => void;
  onActiveChange: (active: boolean) => void;
}

const SettingRow: React.FC<SettingRowProps> = ({
  id,
  label,
  value,
  active,
  onValueChange,
  onActiveChange,
}) => {
  return (
    <div className="flex h-5 w-full items-center gap-2.5">
      <Label id={id} className="flex-1 text-sm">
        {label}
      </Label>
      <Input
        aria-labelledby={id}
        className="h-full w-12.5 rounded-full text-center font-bold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        value={value}
        onChange={(e) => onValueChange(Number(e.target.value))}
        type="number"
      />
      <Switch aria-labelledby={id} checked={active} onCheckedChange={onActiveChange} />
    </div>
  );
};

export { SettingRow };
