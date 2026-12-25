import { GhostButton } from "@/components/noora/Button";
import { ButtonGroup, ButtonGroupItem } from "@/components/noora/ButtonGroup";
import { Slider } from "@/components/noora/Slider";

type Props = { views: string[]; viewNames: Record<string, string>; apart: boolean; depth?: boolean; kv: number; energy: { unit: string; ref: number; min: number; max: number } | null };

export function Controls({ views, viewNames, apart, depth = false, kv, energy }: Props) {
  const unit = energy?.unit ?? "kV", value = energy ? energy.ref : kv;
  return (
    <div className="controls">
      <ButtonGroup label="Look" className="xr-looks">
        <ButtonGroupItem className="xr-look" data-look="film" selected={!depth}>X-ray</ButtonGroupItem>
        <ButtonGroupItem className="xr-look" data-look="depth" selected={depth}>Depth</ButtonGroupItem>
      </ButtonGroup>
      {views.length > 1 && <ButtonGroup label="View">{views.map((v, i) => <ButtonGroupItem key={v} className="xr-view" data-view={v} selected={i === 0}>{viewNames[v] ?? v}</ButtonGroupItem>)}</ButtonGroup>}
      {apart && <GhostButton variant="outline" plain data-apart="" aria-pressed="false">Take apart</GhostButton>}
      <Slider label="Beam" data-kv="" min={energy?.min ?? 35} max={energy?.max ?? 110} step={energy ? 0.1 : 1} defaultValue={value} aria-label={`Beam energy in ${unit}`} output={<><span data-kv-value>{value}</span> {unit}</>} />
    </div>
  );
}
