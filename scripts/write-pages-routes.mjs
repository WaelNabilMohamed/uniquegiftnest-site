import fs from "node:fs/promises";
const routes={version:1,include:["/*"],exclude:["/assets/*","/admin/*","/robots.txt","/favicon.ico"]};
await fs.writeFile("dist/_routes.json",JSON.stringify(routes));
console.log("Configured Pages Functions routes for editable pages, APIs and R2 media.");
