import { crc32 } from "@node-rs/crc32";
export default defineEventHandler(() => ({ hash: crc32("a"), node: process.version }));
