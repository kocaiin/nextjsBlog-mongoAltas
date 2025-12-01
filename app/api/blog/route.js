import { ConnectDB } from "@/lib/config/db";
import BlogModel from "@/lib/models/BlogModel";
import { writeFile } from "fs/promises";
import { NextResponse } from "next/server";
import fs from "fs";

// const LoadDB = async () => {
//   await ConnectDB();
// };
// LoadDB();

// GET blogs 或 GET 单个 blog
export async function GET(request) {
  try {
    await ConnectDB();
    const blogId = request.nextUrl.searchParams.get("id");

    if (blogId) {
      const blog = await BlogModel.findById(blogId);
      if (!blog) {
        return NextResponse.json({ error: "Blog Not Found" }, { status: 404 });
      }
      return NextResponse.json(blog);
    } else {
      const blogs = await BlogModel.find().sort({ createdAt: -1 });
      return NextResponse.json({ blogs });
    }
  } catch (error) {
    console.error("GET Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

// POST 添加博客
export async function POST(request) {
  try {
    await ConnectDB();
    const formData = await request.formData();
    const timestamp = Date.now();

    const image = formData.get("image");

    if (!image) {
      return NextResponse.json(
        { error: "No image uploaded" },
        { status: 400 }
      );
    }

    // 保存图片
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filePath = `./public/${timestamp}_${image.name}`;

    await writeFile(filePath, buffer);
    const imageUrl = `/${timestamp}_${image.name}`;

    // 创建 MongoDB 文档
    await BlogModel.create({
      image: imageUrl,
      title: formData.get("title"),
      intro: formData.get("intro"),
      description: formData.get("description"),
      category: formData.get("category"),
      author: formData.get("author"),
      authorImg: formData.get("authorImg"),
    });

    return NextResponse.json(
      { success: true, msg: "Blog Added" },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

// DELETE 删除博客
export async function DELETE(request) {
  try {
    await ConnectDB();
    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing ID" }, { status: 400 });
    }

    const blog = await BlogModel.findById(id);
    if (!blog) {
      return NextResponse.json({ error: "Blog Not Found" }, { status: 404 });
    }

    // 删除图片文件
    const imagePath = `./public${blog.image}`;
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    // 删除数据库记录
    await BlogModel.findByIdAndDelete(id);

    return NextResponse.json({ msg: "Blog Deleted" });
  } catch (error) {
    console.error("DELETE Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
