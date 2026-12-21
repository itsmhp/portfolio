import { EvilBarChart } from '@/components/evilcharts/charts/recharts-bar-chart'; // evilcharts
import '@/styles/ui.css';

const config = { certificates: { label: 'Certificates', colors: { light: ['var(--signal)'], dark: ['var(--signal)'] } } };

export default function CertChart({ data }: { data: { year: string; certificates: number }[] }) {
  return (
    <EvilBarChart config={config} data={data} xDataKey="year" className="h-56 w-full">
      <EvilBarChart.XAxis dataKey="year" />
      <EvilBarChart.YAxis allowDecimals={false} />
      <EvilBarChart.Tooltip />
      <EvilBarChart.Bar dataKey="certificates" />
    </EvilBarChart>
  );
}
