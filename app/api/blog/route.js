import { ConnectDB } from "@/lib/config/db";
import BlogModel from "@/lib/models/BlogModel";
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";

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

/* ------------------ POST (Upload to Cloudinary) ------------------ */
export async function POST(request) {
  try {
    await ConnectDB();

    const formData = await request.formData();
    const image = formData.get("image");

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Cloudinary upload wrapped in Promise
    const uploadImage = () =>
      new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: "blog_uploads" },
          (err, result) => {
            if (err) reject(err);
            else resolve(result);
          }
        ).end(buffer);
      });

    const uploaded = await uploadImage();

    // Save blog to DB
    await BlogModel.create({
      title: formData.get("title"),
      intro: formData.get("intro"),
      description: formData.get("description"),
      category: formData.get("category"),
      author: formData.get("author"),
      authorImg: formData.get("authorImg"),
      image: uploaded.secure_url,
    });

    return NextResponse.json({ success: true, msg: "Blog Added" });

  } catch (error) {
    console.log("POST Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}


// DELETE 删除博客
export async function DELETE(request) {
  try {
    await ConnectDB();
    const id = request.nextUrl.searchParams.get("id");

    if (!id)
      return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    const blog = await BlogModel.findById(id);
    if (!blog)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Extract Cloudinary public ID
    if (blog.image?.includes("cloudinary")) {
      const publicId = blog.image.split("/").pop().split(".")[0];
      await cloudinary.uploader.destroy(`blog_uploads/${publicId}`);
    }

    await BlogModel.findByIdAndDelete(id);

    return NextResponse.json({ msg: "Blog deleted" });

  } catch (error) {
    console.log("DELETE Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}