const tseslint = require("@typescript-eslint/eslint-plugin");
const tsParser = require("@typescript-eslint/parser");
const playwright = require("eslint-plugin-playwright");
const globals = require("globals");

module.exports = [
    // Ignore generated folders/artifacts
    {
        ignores: [
            "node_modules/**",
            "dist/**",
            "build/**",
            "allure-results/**",
            "allure-report/**",
            "test-results/**",
            "playwright-report/**",
            "blob-report/**",
            "downloads/**",
        ],
    },

    // Lint TS files
    {
        files: ["**/*.ts", "**/*.tsx"],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                sourceType: "module",
                ecmaVersion: "latest",
            },
            globals: {
                ...globals.node,
            },
        },
        plugins: {
            "@typescript-eslint": tseslint,
            playwright,
        },
        rules: {
            // Recommended-ish baseline (practical for test automation)
            "no-console": "off",

            "@typescript-eslint/no-unused-vars": ["warn", {argsIgnorePattern: "^_"}],
            "@typescript-eslint/no-explicit-any": "warn",

            "playwright/no-page-pause": "error",
            "playwright/no-focused-test": "error",
            "playwright/no-skipped-test": "warn",
        },
    },
];
