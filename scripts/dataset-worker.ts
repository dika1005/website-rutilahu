import "dotenv/config";
import { processNextDataset } from "../lib/modules/datasets/dataset-processing.service";
import { prisma } from "../lib/db/prisma";
let stopping = false;
process.on("SIGINT", () => { stopping = true; });
process.on("SIGTERM", () => { stopping = true; });
try {
  do {
    const worked = await processNextDataset();
    if (process.argv.includes("--once")) break;
    if (!worked) await new Promise(resolve => setTimeout(resolve, 1000));
  } while (!stopping);
} finally { await prisma.$disconnect(); }
