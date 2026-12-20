import { CLASS_INFO, type MoveClass } from '../engine/review';
import { CLASS_ICON_SVG } from './art/classIcons';
import { svgSrc } from './art/svg';

export function ClassIcon({ cls, size = 18, className }: { cls: MoveClass; size?: number; className?: string }) {
  return (
    <img
      className={'cls-icon-img' + (className ? ' ' + className : '')}
      src={svgSrc(CLASS_ICON_SVG[cls])}
      width={size}
      height={size}
      alt={CLASS_INFO[cls].label}
      title={CLASS_INFO[cls].label}
      draggable={false}
    />
  );
}
