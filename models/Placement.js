import mongoose from 'mongoose'

const placementSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    packageLpa: { type: Number },
    year: { type: Number },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  },
  { timestamps: true },
)

export const Placement = mongoose.model('Placement', placementSchema)

