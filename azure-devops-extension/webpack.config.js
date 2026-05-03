const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  entry: {
    "hub/index": "./src/hub/index.tsx",
    "settings/index": "./src/settings/index.tsx",
  },
  output: {
    filename: "[name].js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
  resolve: {
    extensions: [".ts", ".tsx", ".js"],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./src/hub/index.html",
      filename: "hub/index.html",
      chunks: ["hub/index"],
    }),
    new HtmlWebpackPlugin({
      template: "./src/settings/index.html",
      filename: "settings/index.html",
      chunks: ["settings/index"],
    }),
  ],
};
