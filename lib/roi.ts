export type Charger = {
  ports: number;
  powerKW: number;      // per port
  unitCost: number;     // hardware per port
  installCost: number;  // install per port
};

export type Inputs = {
  chargers: Charger[];
  pricePerKWh: number;       // sale price ($/kWh)
  kwhRate: number;           // utility energy rate ($/kWh)
  utilizationPct?: number;   // % of 24h per port (0..100)
  sessionsPerDay?: number;   // alternative model
  avgSessionKWh?: number;    // used with sessionsPerDay
  maintenanceUSD?: number;   // annual fixed
  networkUSD?: number;       // annual fixed
  incentivesUSD?: number;    // one-time
};

export type Results = {
  capexUSD: number;
  annualEnergyKWh: number;
  annualRevenueUSD: number;
  annualEnergyCostUSD: number;
  annualDemandCostUSD: number;
  annualGrossMarginUSD: number;
  annualOpexUSD: number;
  annualCashFlowUSD: number;
  simplePaybackYears: number; // Infinity if cashFlow<=0
};

export function computeROI(i: Inputs): Results {
  const capex = i.chargers.reduce(
    (sum, c) => sum + c.ports * (c.unitCost + c.installCost),
    0
  );

  let annualKWh = 0;
  if (i.utilizationPct != null) {
    annualKWh = i.chargers.reduce(
      (sum, c) =>
        sum + 365 * c.ports * c.powerKW * (i.utilizationPct! / 100) * 24,
      0
    );
  } else {
    const totalPorts = i.chargers.reduce((acc, c) => acc + c.ports, 0);
    const sessionsPerDay = i.sessionsPerDay ?? 0;
    const avgSessionKWh = i.avgSessionKWh ?? 0;
    annualKWh = 365 * totalPorts * sessionsPerDay * avgSessionKWh;
  }

  const annualRevenueUSD = annualKWh * i.pricePerKWh;
  const annualEnergyCostUSD = annualKWh * i.kwhRate;
  const annualDemandCostUSD = 0; // MVP: ignore demand charges

  const annualGrossMarginUSD =
    annualRevenueUSD - (annualEnergyCostUSD + annualDemandCostUSD);

  const annualOpexUSD = (i.maintenanceUSD ?? 0) + (i.networkUSD ?? 0);
  const annualCashFlowUSD = annualGrossMarginUSD - annualOpexUSD;

  const netCapex = capex - (i.incentivesUSD ?? 0);
  const simplePaybackYears =
    annualCashFlowUSD > 0 ? netCapex / annualCashFlowUSD : Number.POSITIVE_INFINITY;

  return {
    capexUSD: round2(capex),
    annualEnergyKWh: round2(annualKWh),
    annualRevenueUSD: round2(annualRevenueUSD),
    annualEnergyCostUSD: round2(annualEnergyCostUSD),
    annualDemandCostUSD: round2(annualDemandCostUSD),
    annualGrossMarginUSD: round2(annualGrossMarginUSD),
    annualOpexUSD: round2(annualOpexUSD),
    annualCashFlowUSD: round2(annualCashFlowUSD),
    simplePaybackYears: simplePaybackYears === Infinity ? Infinity : round2(simplePaybackYears),
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
