import type { UDFCompatibleDatafeed } from 'charting_library/datafeeds/udf/src/udf-compatible-datafeed-base';

export interface Window {
  // Assuming UDFCompatibleDatafeed is the constructor type you need
  // You might need to define or import a basic type for UDFCompatibleDatafeed if not available
  Datafeeds: {
    UDFCompatibleDatafeed: new (
      datafeedURL: string,
      updateFrequency?: number,
      options?: object
    ) => UDFCompatibleDatafeed;
  };
}

// Error handling utilities
export type ErrorWithMessage = {
  message: string;
};
