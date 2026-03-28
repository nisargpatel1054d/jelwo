import mongoose from "mongoose";

const blogCommentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const BlogComment = mongoose.model("BlogComment", blogCommentSchema);

export default BlogComment;
