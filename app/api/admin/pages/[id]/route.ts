import type { NextRequest } from "next/server";
import { updateHandler, deleteHandler, restoreHandler } from "@/lib/api";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const url = new URL(req.url);
  if (url.searchParams.get("restore") === "1") return restoreHandler(req, "page_content", params.id);
  return updateHandler(req, "page_content", params.id);
}
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  return restoreHandler(req, "page_content", params.id);
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  return deleteHandler(req, "page_content", params.id);
}
