// src/types/freeice.d.ts
declare module 'freeice' {
  interface FreeiceOptions {
    min?: number;
    max?: number;
    exact?: number;
  }

  function freeice(options?: FreeiceOptions): RTCIceServer[];

  export = freeice;
}