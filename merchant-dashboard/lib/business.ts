// Types of business a shop picks when it registers itself (merchant dashboard, /register).
// Keep in step with backoffice-console/lib/business.ts.
export const businessCategories = [
  { value: "RETAIL_KIOSK", label: "Shop or kiosk" },
  { value: "MARKET_STALL", label: "Market stall" },
  { value: "FOOD", label: "Food and drink" },
  { value: "PHARMACY", label: "Pharmacy" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "SERVICES", label: "Services (salon, repairs, printing…)" },
  { value: "OTHER", label: "Something else" },
] as const;

export function businessCategoryLabel(value: string): string {
  return businessCategories.find((category) => category.value === value)?.label ?? value;
}
