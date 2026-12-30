import { crc32 } from "@node-rs/crc32";
export const GET = () => Response.json({ hash: crc32("a"), node: process.version });
