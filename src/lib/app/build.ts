declare const __APP_BUILD_ID__: string;
export const BUILD_ID: string = typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : 'dev';
/** True only when the server reports a real, different build. */
export function isNewBuild(current: string, served: unknown): boolean {
  return typeof served === 'string' && served.length > 0 && served.length < 100 && served !== current;
}
