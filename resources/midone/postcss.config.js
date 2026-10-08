module.exports = (ctx) => ({
    plugins: [
        require("postcss-import"),
        require("tailwindcss/nesting"),
        require("tailwindcss")("./tailwind.config.js"),
        require("autoprefixer"),
        ...(ctx.env === "production" ? [require("cssnano")({ preset: "default" })] : []),
    ],
});
