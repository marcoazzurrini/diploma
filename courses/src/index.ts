import { matematicaDemo } from "./matematica-demo.ts";
import { storia } from "./storia/index.ts";

/**
 * Every course package the app can load, as raw data. The harness checks each
 * one with `parseCourse` before use.
 */
export const coursePackages = [matematicaDemo, storia];
