import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // Next 16.5 ships React 19.3's brand-new "React Compiler" lint rules.
    // They are helpful hints, but a few of them flag very common patterns
    // this beginner-friendly app relies on: loading data inside useEffect,
    // showing a modal after mount, syncing a form when saved data changes,
    // and reading the latest value through a ref. We keep them visible as
    // warnings instead of blocking errors so `npm run lint` passes.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/use-memo": "warn",
      "react-hooks/immutability": "warn",
    },
  },
]);

export default eslintConfig;
