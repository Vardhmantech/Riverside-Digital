import type { NextRequest } from "next/server";
import { listHandler, createHandler, updateHandler, deleteHandler } from "@/lib/api";

export async function GET(req: NextRequest) { return listHandler(req, "services"); }
export async function POST(req: NextRequest) { return createHandler(req, "services"); }
