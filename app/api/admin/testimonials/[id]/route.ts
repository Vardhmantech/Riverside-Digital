import type { NextRequest } from "next/server";
import { updateHandler, deleteHandler } from "@/lib/api";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  return updateHandler(req, "testimonials", params.id);
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  return deleteHandler(req, "testimonials", params.id);
}
