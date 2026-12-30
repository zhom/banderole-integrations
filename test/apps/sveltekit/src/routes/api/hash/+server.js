import { json } from "@sveltejs/kit";
import { crc32 } from "@node-rs/crc32";
export const GET = () => json({ hash: crc32("a"), node: process.version });
