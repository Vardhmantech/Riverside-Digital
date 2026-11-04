import type { NextRequest } from "next/server";
import { listHandler, createHandler } from "@/lib/api";

export async function GET(req: NextRequest) { return listHandler(req, "page_content"); }
export async function POST(req: NextRequest) { return createHandler(req, "page_content"); }
