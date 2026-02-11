import { fileURLToPath } from "url";
import { dirname } from "path";

// Get the current file path (similar to __filename)
const __filename = fileURLToPath(import.meta.url);

// Get the current directory path (similar to __dirname)
export const __dirname = dirname(__filename);
