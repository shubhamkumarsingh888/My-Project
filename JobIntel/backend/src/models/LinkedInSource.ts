import mongoose from 'mongoose';

const { Schema } = mongoose;

export interface ILinkedInSource extends mongoose.Document {
  keyword: string;
  location?: string;
  lastSynced?: Date;
  nextSyncDate?: Date;
  syncFrequency?: string;
  active: boolean;
  jobCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const LinkedInSourceSchema = new Schema<ILinkedInSource>(
  {
    keyword: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
      lowercase: true
    },
    location: {
      type: String,
      default: 'India',
      index: true
    },
    lastSynced: Date,
    nextSyncDate: Date,
    syncFrequency: {
      type: String,
      enum: ['hourly', '6hourly', 'daily', 'weekly'],
      default: '6hourly'
    },
    active: {
      type: Boolean,
      default: true,
      index: true
    },
    jobCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Index for finding active sources to sync
LinkedInSourceSchema.index({ active: 1, nextSyncDate: 1 });

export const LinkedInSource = mongoose.model<ILinkedInSource>(
  'LinkedInSource',
  LinkedInSourceSchema
);
