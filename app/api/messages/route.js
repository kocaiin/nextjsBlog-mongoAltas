import { ConnectDB } from "@/lib/config/db";
import MessageModel from "@/lib/models/MessageModel";
import { NextResponse } from "next/server";

// GET all messages
export async function GET() {
  try {
    await ConnectDB();
    const messages = await MessageModel.find().sort({ createdAt: -1 });
    return NextResponse.json({ messages });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

// POST add new message
export async function POST(request) {
  try {
    await ConnectDB();
    const { content } = await request.json();

    if (!content) {
      return NextResponse.json({ error: "Content required" }, { status: 400 });
    }

    await MessageModel.create({ content });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

// DELETE a message
export async function DELETE(request) {
  try {
    await ConnectDB();
    const id = request.nextUrl.searchParams.get("id");

    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await MessageModel.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
