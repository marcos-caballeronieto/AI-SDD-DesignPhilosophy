#!/usr/bin/env node

import { createProgram } from "./program.js";
import { formatError } from "./core/diagnostics.js";

createProgram().parseAsync(process.argv).catch((error) => {
  console.error(`Error: ${formatError(error)}`);
  process.exitCode = 1;
});
