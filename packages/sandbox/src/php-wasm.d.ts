/** The engine files of php-wasm, which ship without types of their own. */
declare module "php-wasm/php8.4-*.mjs" {
  import type { PhpRuntimeFactory } from "php-wasm/public";

  const factory: PhpRuntimeFactory;
  export default factory;
}
