'use client';

import { useState } from 'react';

type ChargerRow = { ports: number; powerKW: number; unitCost: number; installCost: number };

export default function RoiPage() {
  const [chargers, setChargers] = useState<ChargerRow[]>([
    { ports: 2, powerKW: 11, unitCost: 1200, installCost: 1800 }
  ]);
  const [mode, setMode] = useState<'util' | 'sessions'>('util');
  const [pricePerKWh, setPricePerKWh] = useState(0.35);
  const [kwhRate, setKwhRate] = useState(0.12);
  const [utilizationPct, setUtilizationPct] = useState(8);
  const [sessionsPerDay, setSessionsPerDay] = useState(3);
  const [avgSessionKWh, setAvgSessionKWh] = useState(22);
  const [maintenanceUSD, setMaintenanceUSD] = useState(600);
  const [networkUSD, setNetworkUSD] = useState(240);
  const [incentivesUSD, setIncentivesUSD] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addRow = () => setChargers((c) => [...c, { ports: 1, powerKW: 7.7, unitCost: 900, installCost: 1400 }]);
  const delRow = (i: number) => setChargers((c) => c.filter((_, idx) => idx !== i));

  const submit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const body: any = {
        chargers: chargers.map(c => ({
          ports: Number(c.ports),
          powerKW: Number(c.powerKW),
          unitCost: Number(c.unitCost),
          installCost: Number(c.installCost),
        })),
        pricePerKWh: Number(pricePerKWh),
        kwhRate: Number(kwhRate),
        maintenanceUSD: Number(maintenanceUSD),
        networkUSD: Number(networkUSD),
        incentivesUSD: Number(incentivesUSD),
      };
      if (mode === 'util') {
        body.utilizationPct = Number(utilizationPct);
      } else {
        body.sessionsPerDay = Number(sessionsPerDay);
        body.avgSessionKWh = Number(avgSessionKWh);
      }
      const res = await fetch('/api/roi/compute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(JSON.stringify(json.error ?? json));
      setResult(json.results);
    } catch (e: any) {
      setError(e.message ?? 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <h2>ROI Calculator</h2>
      <p>Enter charger configuration and pricing to estimate annual cash flow and simple payback.</p>

      <section style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 8, margin: '16px 0' }}>
        <h3>Chargers</h3>
        {chargers.map((c, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 8 }}>
            <label>Ports
              <input type="number" value={c.ports} min={1} onChange={e => update(i, 'ports', e.target.value)} />
            </label>
            <label>Power kW/port
              <input type="number" step="0.1" value={c.powerKW} onChange={e => update(i, 'powerKW', e.target.value)} />
            </label>
            <label>Unit $/port
              <input type="number" step="0.01" value={c.unitCost} onChange={e => update(i, 'unitCost', e.target.value)} />
            </label>
            <label>Install $/port
              <input type="number" step="0.01" value={c.installCost} onChange={e => update(i, 'installCost', e.target.value)} />
            </label>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <button onClick={() => delRow(i)} disabled={chargers.length === 1}>Remove</button>
            </div>
          </div>
        ))}
        <button onClick={addRow}>Add Charger Row</button>
      </section>

      <section style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 8, margin: '16px 0' }}>
        <h3>Pricing & Costs</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          <label>Sale price $/kWh
            <input type="number" step="0.01" value={pricePerKWh} onChange={e => setPricePerKWh(Number(e.target.value))} />
          </label>
          <label>Utility rate $/kWh
            <input type="number" step="0.01" value={kwhRate} onChange={e => setKwhRate(Number(e.target.value))} />
          </label>
          <label>Maintenance $/yr
            <input type="number" step="0.01" value={maintenanceUSD} onChange={e => setMaintenanceUSD(Number(e.target.value))} />
          </label>
          <label>Network $/yr
            <input type="number" step="0.01" value={networkUSD} onChange={e => setNetworkUSD(Number(e.target.value))} />
          </label>
          <label>Incentives $ (one-time)
            <input type="number" step="0.01" value={incentivesUSD} onChange={e => setIncentivesUSD(Number(e.target.value))} />
          </label>
        </div>
      </section>

      <section style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 8, margin: '16px 0' }}>
        <h3>Utilization Model</h3>
        <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
          <label><input type="radio" checked={mode === 'util'} onChange={() => setMode('util')} /> Percent of day per port</label>
          <label><input type="radio" checked={mode === 'sessions'} onChange={() => setMode('sessions')} /> Sessions/day per port</label>
        </div>
        {mode === 'util' ? (
          <label>Utilization %
            <input type="number" step="0.1" min={0} max={100} value={utilizationPct} onChange={e => setUtilizationPct(Number(e.target.value))} />
          </label>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            <label>Sessions / day / port
              <input type="number" step="0.1" min={0} value={sessionsPerDay} onChange={e => setSessionsPerDay(Number(e.target.value))} />
            </label>
            <label>Avg kWh / session
              <input type="number" step="0.1" min={0} value={avgSessionKWh} onChange={e => setAvgSessionKWh(Number(e.target.value))} />
            </label>
          </div>
        )}
      </section>

      <button onClick={submit} disabled={loading}>{loading ? 'Calculating...' : 'Calculate ROI'}</button>

      {error && <p style={{ color: 'crimson' }}>Error: {error}</p>}
      {result && (
        <div style={{ marginTop: 24 }}>
          <h3>Results</h3>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              <Row label="CAPEX (USD)" val={fmt(result.capexUSD)} />
              <Row label="Annual Energy (kWh)" val={fmt(result.annualEnergyKWh)} />
              <Row label="Annual Revenue (USD)" val={fmt(result.annualRevenueUSD)} />
              <Row label="Annual Energy Cost (USD)" val={fmt(result.annualEnergyCostUSD)} />
              <Row label="Annual Demand Cost (USD)" val={fmt(result.annualDemandCostUSD)} />
              <Row label="Annual Gross Margin (USD)" val={fmt(result.annualGrossMarginUSD)} />
              <Row label="Annual Opex (USD)" val={fmt(result.annualOpexUSD)} />
              <Row label="Annual Cash Flow (USD)" val={fmt(result.annualCashFlowUSD)} />
              <Row label="Simple Payback (years)" val={result.simplePaybackYears === Infinity ? 'No payback' : result.simplePaybackYears.toFixed(1)} />
            </tbody>
          </table>
        </div>
      )}
    </main>
  );

  function fmt(n: number) {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n ?? 0);
  }

  function update(i: number, key: keyof ChargerRow, v: any) {
    setChargers((rows) => {
      const copy = rows.slice();
      (copy[i] as any)[key] = Number(v);
      return copy;
    });
  }
}

function Row({ label, val }: { label: string; val: any }) {
  return (
    <tr>
      <td style={{ borderTop: '1px solid #e5e7eb', padding: 8, fontWeight: 600 }}>{label}</td>
      <td style={{ borderTop: '1px solid #e5e7eb', padding: 8, textAlign: 'right' }}>{val}</td>
    </tr>
  );
}
