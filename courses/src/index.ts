import { matematicaDemo } from "./matematica-demo.ts";
import { storiaDemo } from "./storia-demo.ts";

/**
 * Every course package the app can load, as raw data. The harness checks each
 * one with `parseCourse` before use.
 */
export const coursePackages = [matematicaDemo, storiaDemo];
