const path = require("node:path");
const { pathToFileURL } = require("node:url");

module.exports = { URL_OF_PAGE: pathToFileURL(path.join(__dirname, "..", "index.html")).href };
