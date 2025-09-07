import { NextResponse } from 'next/server';
import { z } from 'zod';
import { computeROI, type Inputs } from '@/lib/roi';

const ChargerSchema = z.object({
  ports: z.number().int().positive(),
  powerKW: z.number().positive(),
  unitCost: z.number().nonnegative(),
  installCost: z.number().nonnegative(),
});

const BodySchema = z.object({
  chargers: z.array(ChargerSchema).min(1),
  pricePerKWh: z.number().nonnegative(),
  kwhRate: z.number().nonnegative(),
  utilizationPct: z.number().min(0).max(100).optional(),
  sessionsPerDay: z.number().nonnegative().optional(),
  avgSessionKWh: z.number().nonnegative().optional(),
  maintenanceUSD: z.number().nonnegative().optional(),
  networkUSD: z.number().nonnegative().optional(),
  incentivesUSD: z.number().nonnegative().optional(),
}).refine((b) => {
  return (b.utilizationPct != null) || (b.sessionsPerDay != null && b.avgSessionKWh != null);
}, {
  message: "Provide utilizationPct OR sessionsPerDay+avgSessionKWh"
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = BodySchema.parse(json) as Inputs;
    const results = computeROI(body);
    return NextResponse.json({ ok: true, results });
  } catch (err: any) {
    if (err?.issues) {
      return NextResponse.json({ ok: false, error: err.issues }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: err?.message ?? 'Unknown error' }, { status: 500 });
  }
}
