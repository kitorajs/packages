//#region src/core/regression.d.ts
/** The best-fit line `y = slope·x + intercept` through the points, or null when it is undefined (fewer than two distinct x). */
export declare function linearRegression(points: readonly {
  x: number;
  y: number;
}[]): {
  slope: number;
  intercept: number;
} | null;
//#endregion