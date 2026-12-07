import js from "@eslint/js";
import * as figmaPlugin from "@figma/eslint-plugin-figma-plugins";
import importPlugin from "eslint-plugin-import";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

// One configuration for the repository. Every package runs `eslint .` from its own directory, which finds this file.
// Only TypeScript is linted, and tests (`*.spec.ts`) are not.
export default defineConfig(
    // ESLint 8 didn't report unused directives, and the generated files carry a blanket `eslint-disable`.
    { linterOptions: { reportUnusedDisableDirectives: "off" } },
    globalIgnores(["**/dist/**", "**/*.spec.ts", "packages/components-foundation/scripts/**"]),
    {
        files: ["**/*.ts"],
        extends: [js.configs.recommended, tseslint.configs.recommended],
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {
                project: true,
            },
        },
        plugins: {
            import: importPlugin,
        },
        rules: {
            "no-unused-vars": "off",
            "no-extra-boolean-cast": "off",
            "no-empty-function": "off",
            "@typescript-eslint/no-empty-function": ["error", { allow: ["asyncMethods", "methods"] }],
            "@typescript-eslint/no-unsafe-declaration-merging": "off",
            "@typescript-eslint/no-unused-expressions": "off",
            "@typescript-eslint/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
            "@typescript-eslint/no-use-before-define": "off",
            "@typescript-eslint/typedef": "off",
            "@typescript-eslint/explicit-function-return-type": "off",
            "max-len": ["off"],
            "import/order": "error",
            "sort-imports": [
                "error",
                {
                    ignoreCase: true,
                    ignoreDeclarationSort: true,
                },
            ],
            "comma-dangle": "off",
            "@typescript-eslint/no-empty-interface": [
                "error",
                {
                    allowSingleExtends: true,
                },
            ],
            "@typescript-eslint/naming-convention": [
                "error",
                {
                    selector: "default",
                    format: ["UPPER_CASE", "camelCase", "PascalCase"],
                    leadingUnderscore: "allow",
                },
                {
                    selector: "property",
                    format: null, // disable for property names because of our foo__expanded convention for JSS
                    // TODO: I think we can come up with a regex that ignores variables with __ in them
                },
                {
                    selector: "variable",
                    format: null, // disable for variable names because of our foo__expanded convention for JSS
                    // TODO: I think we can come up with a regex that ignores variables with __ in them
                },
                {
                    selector: "interface",
                    format: ["PascalCase"],
                    custom: {
                        regex: "^I[A-Z]",
                        match: false,
                    },
                },
            ],
            "@typescript-eslint/no-inferrable-types": "off",
            "no-prototype-builtins": "off",
            "no-fallthrough": "off",
            "no-unexpected-multiline": "off",
            "@typescript-eslint/no-unused-vars": ["warn", { args: "none" }],
            "@typescript-eslint/no-explicit-any": "off",
            // Uses of `@deprecated` are a warning until the remaining callers are updated. The beta shims, the JSON anatomy, and the CLI still call them, so they are excluded below.
            "@typescript-eslint/no-deprecated": "warn",
        },
    },
    {
        files: [
            "**/deprecated.ts",
            "packages/adaptive-ui/src/core/styles/anatomy.ts",
            "packages/adaptive-ui/src/core/compile/json-anatomy.ts",
            "packages/adaptive-ui-cli/**/*.ts",
        ],
        rules: {
            "@typescript-eslint/no-deprecated": "off",
        },
    },
    {
        files: ["packages/components-fast/**/*.ts"],
        rules: {
            "@typescript-eslint/naming-convention": [
                "error",
                {
                    selector: "typeLike",
                    format: ["UPPER_CASE", "camelCase", "PascalCase"],
                    leadingUnderscore: "allow",
                },
            ],
            "@typescript-eslint/no-empty-object-type": "off",
            "@typescript-eslint/no-unsafe-function-type": "off",
        },
    },
    {
        files: ["packages/components-fast/**/*.ts"],
        ignores: ["**/*.stories.ts"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    patterns: ["**/stories/**", "**/*.pw.spec.ts"],
                },
            ],
        },
    },
    {
        // The sandbox side of the Figma plugin.
        files: ["packages/adaptive-ui-designer-figma-plugin/src/figma/**/*.ts"],
        plugins: {
            "@figma/figma-plugins": figmaPlugin,
        },
        rules: {
            ...figmaPlugin.flatConfigs.recommended.rules,
        },
    },
);
