import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { BarChart } from '../components/BarChart.jsx';
import { ChartCard } from '../components/ChartCard.jsx';
import { KpiCard } from '../components/KpiCard.jsx';
import { LineChart } from '../components/LineChart.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { SegmentedControl } from '../components/SegmentedControl.jsx';
import { DataGate } from './DataGate.jsx';

const RANGES = [
  { value: '12', label: '12 mo' },
  { value: '36', label: '3 yr' },
  { value: 'all', label: 'All' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const formatMonth = (ym) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(2, 4)}`;

export function OverviewContainer() {
  return <DataGate>{(repo) => <Overview repo={repo} />}</DataGate>;
}

/** Stateful: owns the chart range and derives aggregates from the repository. */
function Overview({ repo }) {
  const navigate = useNavigate();
  const [range, setRange] = useState('36');

  const kpis = useMemo(() => repo.kpis(new Date()), [repo]);
  const monthly = useMemo(
    () => repo.monthlyCounts(range === 'all' ? undefined : Number(range)),
    [repo, range],
  );
  const vendors = useMemo(() => repo.topVendors(10), [repo]);
  const cwes = useMemo(() => repo.topCwes(8), [repo]);

  const toVendor = useCallback(
    (v) => navigate(`/explorer?vendor=${encodeURIComponent(v)}`),
    [navigate],
  );
  const toCwe = useCallback((c) => navigate(`/explorer?cwe=${encodeURIComponent(c)}`), [navigate]);

  const pct = (n) => `${((n / kpis.total) * 100).toFixed(1)}% of catalog`;

  return (
    <div className="o-stack o-stack--lg">
      <PageHeader
        title="Threat overview"
        subtitle={`Actively exploited vulnerabilities tracked by CISA · catalog released ${repo.meta.dateReleased.slice(0, 10)}`}
      />

      <section aria-label="Key indicators" className="o-grid o-grid--kpis">
        <KpiCard
          label="Known exploited CVEs"
          value={kpis.total}
          hint="Total entries in the KEV catalog"
          tone="info"
        />
        <KpiCard
          label={`Added last ${kpis.recentDays} days`}
          value={kpis.recent}
          hint="New exploitation evidence"
          tone="info"
        />
        <KpiCard
          label="Ransomware-linked"
          value={kpis.ransomware}
          hint={pct(kpis.ransomware)}
          tone="critical"
        />
        <KpiCard
          label="Past remediation due date"
          value={kpis.overdue}
          hint="BOD 22-01 / 26-04 due date has passed"
          tone="critical"
        />
        <KpiCard
          label={`Due in next ${kpis.soonDays} days`}
          value={kpis.dueSoon}
          hint="Patch window closing"
          tone="warning"
        />
      </section>

      <div className="o-grid o-grid--charts">
        <ChartCard
          className="o-span-full"
          title="KEVs added per month"
          description="How fast newly exploited vulnerabilities are being confirmed"
          controls={
            <SegmentedControl
              label="Time range"
              options={RANGES}
              value={range}
              onChange={setRange}
            />
          }
          data={monthly}
          valueLabel="KEVs added"
        >
          <LineChart
            data={monthly}
            formatLabel={formatMonth}
            ariaLabel={`Line chart of KEVs added per month, ${monthly.length} months`}
          />
        </ChartCard>

        <ChartCard
          title="Top vendors"
          description="Click a bar to explore that vendor"
          data={vendors}
        >
          <BarChart
            data={vendors}
            onSelect={toVendor}
            ariaLabel="Top 10 vendors by number of KEVs"
          />
        </ChartCard>

        <ChartCard
          title="Top weakness types (CWE)"
          description="Root-cause classes behind exploited bugs"
          data={cwes}
        >
          <BarChart
            data={cwes}
            onSelect={toCwe}
            labelWidth={90}
            ariaLabel="Top CWEs by number of KEVs"
          />
        </ChartCard>
      </div>
    </div>
  );
}
