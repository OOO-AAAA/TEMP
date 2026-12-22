const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
    { ignores: ["node_modules/**", "coverage/**", "**/bin/**", "**/obj/**"] },
    js.configs.recommended,
    {
        files: ["TEMPapi/wwwroot/**/*.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "script",
            globals: { ...globals.browser, module: "readonly" }
        },
        rules: {
            // Potential logic errors
            "eqeqeq": "error",
            "no-use-before-define": ["error", { functions: false }],
            "no-implicit-globals": "error",
            "no-shadow": "warn",
            // Code style
            "curly": ["warn", "all"],
            "prefer-const": "warn",
            "no-var": "error",
            "semi": ["warn", "always"],
            "quotes": ["warn", "double", { avoidEscape: true }],
            "max-len": ["warn", { code: 120 }],
            // Complexity limits
            "complexity": ["warn", 10],
            "max-depth": ["warn", 3],
            "max-params": ["warn", 3]
        }
    },
    {
        // Page scripts are ES modules that use the shared ShopValidation helper
        files: ["TEMPapi/wwwroot/shop.js", "TEMPapi/wwwroot/feedback.js"],
        languageOptions: {
            sourceType: "module",
            globals: { ShopValidation: "readonly" }
        }
    },
    {
        files: ["tests/**/*.js", "eslint.config.js"],
        languageOptions: {
            sourceType: "commonjs",
            globals: { ...globals.node, ...globals.jest }
        }
    }
];
