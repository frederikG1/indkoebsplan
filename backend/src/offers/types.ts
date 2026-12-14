// Vores eget tilbudsformat. Tjeks data oversættes til denne type,
// så resten af appen ikke afhænger af Tjeks feltnavne.
export type Offer = {
  chainName: string;
  chainDescription: string;
  productName: string;
  quantity: number | null;
  unit: string | null;
  priceCents: number;
  beforePriceCents: number | null;
  validFrom: string; // ISO 8601
  validTo: string; // ISO 8601
};
