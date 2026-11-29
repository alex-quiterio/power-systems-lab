import js from "@eslint/js";
import tseslint from "typescript-eslint";

const layer = (files, banned, message) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      { patterns: [{ group: banned, message }, { group: ["../*/**", "../../*"], message: "Use alias imports (@domain, @application, ...) across folders." }] },
    ],
  },
});

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  layer(["src/domain/**/*.ts"], ["@application", "@application/*", "@infrastructure", "@infrastructure/*", "@apps/*"], "The domain depends on nothing outside itself."),
  layer(["src/application/**/*.ts"], ["@infrastructure", "@infrastructure/*", "@apps/*"], "Application code may only depend on the domain."),
  layer(["src/infrastructure/**/*.ts"], ["@apps/*"], "Infrastructure must not depend on apps."),
);
