const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const directories = ["src", "migrations", "seeders", "tests"];
const rootFiles = ["calendar.js", "login.js"];

function javascriptFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) return javascriptFiles(entryPath);
    return entry.isFile() && entry.name.endsWith(".js") ? [entryPath] : [];
  });
}

const files = [
  ...directories.flatMap((directory) =>
    javascriptFiles(path.join(projectRoot, directory))
  ),
  ...rootFiles.map((file) => path.join(projectRoot, file))
];

files.forEach((file) => {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
});

console.log(`${files.length} JavaScript-Dateien erfolgreich geprüft.`);
