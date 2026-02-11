import { mkdir, appendFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { __dirname } from "../config/__dirname.js";
import expressAsyncHandler from "express-async-handler";
async function logEvent(message, fileName) {
  console.log(message);
  try {
    const folderPath = join(__dirname, "..", "logs");
    if (!existsSync(folderPath)) {
      await mkdir(folderPath, { recursive: true });
    }

    return await appendFile(join(folderPath, fileName), message);
  } catch (error) {
    console.error("error", error);
  }
}

const logger = expressAsyncHandler((req, res, next) => {
  logEvent(
    `${req.method}\t${req.headers.origin}\t${req.path} \t${formatDate(
      new Date(),
    )}\t${crypto.randomUUID()} \n`,
    "logs.txt",
  );
  next();
});

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export { logger, logEvent };
