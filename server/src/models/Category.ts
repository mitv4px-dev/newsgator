import mongoose, { Schema, Document } from 'mongoose'

export interface ICategory extends Document {
  name: string
  slug: string
  description: string
  articleCount: number
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { 
      type: String, 
      required: true, 
      unique: true,
      enum: ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz']
    },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    articleCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model<ICategory>('Category', CategorySchema)
