import { Catalog, Plan, valid } from "../../shared/shared";
export function parseArea(raw: string) {
  const n = Number(raw);
  return (/^\d*\.?\d$/.test(raw) && raw.includes(".") && valid(n)) ||
    (/^\d+$/.test(raw) && valid(n))
    ? n
    : 0;
}
export type Draft = {
  plan: Plan;
  step: number;
  previous?: string;
  resume?: number;
};
type Action =
  | { type: "restore"; draft: Draft }
  | { type: "begin"; plan: Plan }
  | { type: "edit"; change: Partial<Plan> }
  | { type: "switch"; crop: string }
  | { type: "move"; step: number }
  | { type: "clear" };
export function reducer(d: Draft | null, a: Action): Draft | null {
  if (a.type === "restore") return a.draft;
  if (a.type === "clear") return null;
  if (a.type === "begin") return { plan: a.plan, step: 1 };
  if (!d) return null;
  switch (a.type) {
    case "move":
      return { ...d, resume: a.step || d.step || d.resume, step: a.step };
    case "edit":
      return { plan: { ...d.plan, ...a.change }, step: d.step };
    case "switch":
      return {
        ...d,
        previous: d.previous === a.crop ? undefined : d.plan.crop,
        plan: { ...d.plan, crop: a.crop },
      };
  }
}
export function restore(c: Catalog): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem("planting") || "null"),
      p = d?.plan;
    if (
      p &&
      c.places.some((x) => x.id === p.place) &&
      c.crops.some((x) => x.id === p.crop) &&
      c.quarters.includes(p.quarter) &&
      Number.isFinite(p.area)
    )
      return {
        plan: {
          place: p.place,
          crop: p.crop,
          area: p.area,
          quarter: p.quarter,
        },
        step: 0,
        resume:
          Number.isInteger(d.step) && d.step >= 1 && d.step <= 4
            ? valid(p.area)
              ? d.step
              : Math.min(d.step, 2)
            : [1, 2, 3, 4].includes(d.resume)
              ? valid(p.area)
                ? d.resume
                : Math.min(2, d.resume)
              : 1,
      };
  } catch {}
  return null;
}
