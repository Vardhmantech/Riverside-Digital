import type { NextRequest } from "next/server";
import { listHandler, createHandler } from "@/lib/api";

export async function GET(req: NextRequest) { return listHandler(req, "portfolio"); }
export async function POST(req: NextRequest) { return createHandler(req, "portfolio"); }
