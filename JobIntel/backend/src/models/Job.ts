import mongoose from "mongoose";

const { Schema } = mongoose;

export interface IJob extends mongoose.Document {
  source: string;
  companyId?: mongoose.Types.ObjectId;
  title: string;
  location?: string;
  country?: string;
  employmentType?: string;
  description?: string;
  requirements?: string[];
  responsibilities?: string[];
  ctc?: string;
  applyUrl?: string;
  externalId?: string;
  rawHtml?: string;
  parsedAt?: Date;
  status: string;
  meta?: any;
  batch?: string[];
  eligibleBatches?: number[];
  
  // PHASE 1 ENHANCEMENTS - LinkedIn Integration
  extracted_skills?: string[];
  salary?: {
    min?: number;
    max?: number;
    currency?: string;
    posted_salary?: string;
  };
  experience_level?: string;
  remote?: string | boolean;
  linkedinMetadata?: {
    jobId?: string;
    applicantsCount?: number;
    postedTime?: string;
    companySize?: string;
    industry?: string;
    seniority?: string;
  };
  matchingData?: {
    normalized_skills?: string[];
    skill_count?: number;
    salary_range?: [number, number];
    location_normalized?: string;
  };
  minimumExperience?: number;
  
  createdAt?: Date;
  postedAt?: Date;
  updatedAt?: Date;
}

const JobSchema = new Schema<IJob>(
  {
    source: String,
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    title: { type: String, required: true, index: true },
    location: String,
    country: { type: String, index: true, default: 'India' },
    employmentType: String,
    description: String,
    requirements: [String],
    responsibilities: [String],
    ctc: String,
    applyUrl: String,
    externalId: { type: String, index: true },
    rawHtml: String,
    parsedAt: Date,
    status: { type: String, default: "draft" },
    meta: Schema.Types.Mixed,
    batch: [String],
    eligibleBatches: [Number],
    
    // PHASE 1 ENHANCEMENTS
    extracted_skills: { 
      type: [String], 
      default: [],
      index: true
    },
    salary: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'INR' },
      posted_salary: String
    },
    experience_level: { 
      type: String, 
      enum: ['Entry Level', 'Junior', 'Mid-Level', 'Senior', 'Lead', 'Not Specified'],
      default: 'Not Specified',
      index: true
    },
    remote: { 
      type: Schema.Types.Mixed,
      default: false
    },
    linkedinMetadata: Schema.Types.Mixed,
    matchingData: Schema.Types.Mixed,
    minimumExperience: Number,
  },
  { timestamps: true }
);

export const Job = mongoose.model<IJob>("Job", JobSchema);
