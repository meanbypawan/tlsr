import mongoose from 'mongoose'

const batchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    mode: { type: String, default: 'Online' },
    status: {
      type: String,
      enum: ['upcoming', 'running', 'completed'],
      default: 'upcoming',
    },
  },
  { timestamps: true },
)

export const Batch = mongoose.model('Batch', batchSchema)

