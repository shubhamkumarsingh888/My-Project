import mongoose from 'mongoose';

const { Schema } = mongoose;

export interface ISyncLog {
  syncId: string;
  source: string;
  keywords?: string[];
  startedAt: Date;
  completedAt?: Date;
  status: 'in_progress' | 'completed' | 'failed';
  statistics: {
    processed: number;
    added: number;
    updated: number;
    duplicates: number;
    errors: number;
    duration: number;
  };
  logs: {
    timestamp: Date;
    message: string;
    status: 'info' | 'warning' | 'error';
  }[];
  errors?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const SyncLogSchema = new Schema<ISyncLog>(
  {
    syncId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    source: {
      type: String,
      default: 'linkedin',
      index: true
    },
    keywords: [String],
    startedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    completedAt: Date,
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'failed'],
      default: 'in_progress',
      index: true
    },
    statistics: {
      processed: { type: Number, default: 0 },
      added: { type: Number, default: 0 },
      updated: { type: Number, default: 0 },
      duplicates: { type: Number, default: 0 },
      errors: { type: Number, default: 0 },
      duration: { type: Number, default: 0 } // in seconds
    },
    logs: [
      {
        timestamp: { type: Date, default: Date.now },
        message: String,
        status: {
          type: String,
          enum: ['info', 'warning', 'error'],
          default: 'info'
        }
      }
    ],
    errors: [String]
  },
  { timestamps: true }
);

// Index for finding recent syncs
SyncLogSchema.index({ startedAt: -1 });
SyncLogSchema.index({ status: 1, completedAt: -1 });

export const SyncLog = mongoose.model<ISyncLog>('SyncLog', SyncLogSchema);
