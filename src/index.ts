#!/usr/bin/env node
import { startServer } from "./mcp.js";
import process from "node:process";

startServer().catch((error) => {
  console.error("Lỗi sập Server:", error);
  process.exit(1);
});