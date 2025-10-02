export interface SupportedSymbol {
  id: number;
  rootSymbol: string;
  relatedMicroSymbol: string | null;
  exchange: string;
  instrumentName: string;
  tickValue: number;
  minimumTickIncrement: string;
  settlementMethod: string;
  notes: string | null;
}
