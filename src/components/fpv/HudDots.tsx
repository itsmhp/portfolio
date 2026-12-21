import { HalftoneDots } from '@/components/ui/halftone-dots'; // Kobra
import '@/styles/ui.css';

export default function HudDots({ src }: { src: string }) {
  return <HalftoneDots src={src} accent="#D4FF3D" className="hud-dots-canvas" />;
}
