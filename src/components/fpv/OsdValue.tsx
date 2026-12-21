import { SplitFlap } from '@/components/motion/split-flap'; // beUI
import '@/styles/ui.css';

export default function OsdValue({ value }: { value: string }) {
  // Flips once on load, like a flight board settling on the current numbers.
  return <SplitFlap value={value} initialValue={' '.repeat(value.length)} />;
}
