import mongoose from 'mongoose'

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    mode: { type: String, default: 'Online' }, // Online / Offline / Hybrid
    category: { type: String }, // Full Stack / Data / AI-ML etc
    durationWeeks: { type: Number },
    isActive: { type: Boolean, default: true },
    contentOutline: [{ type: String }],
  },
  { timestamps: true },
)

export const Course = mongoose.model('Course', courseSchema)

