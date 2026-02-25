import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String, required: true },
    interestedProgram: { type: String },
  },
  { timestamps: true },
)

export const User = mongoose.model('User', userSchema)

