import mongoose from 'mongoose';

export const SUBJECT_TOPICS = [
  'AI Solutions',
  'SaaS Development',
  'Custom Web / Mobile App',
  'Cloud & DevOps',
  'Enterprise Software',
  'Product Demo',
  'General Enquiry',
];

export const INQUIRY_TYPES = [
  'Send a message',
  'Book a free consultation',
];

export const INQUIRY_STATUSES = [
  'new',
  'in_review',
  'contacted',
  'closed',
  'spam',
];

const inquirySchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [120, 'Full name is too long'],
    },
    workEmail: {
      type: String,
      required: [true, 'Work email is required'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email is too long'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number is too long'],
      default: null,
    },
    company: {
      type: String,
      trim: true,
      maxlength: [160, 'Company name is too long'],
      default: null,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      enum: {
        values: SUBJECT_TOPICS,
        message: 'Invalid subject topic',
      },
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [10, 'Message must be at least 10 characters'],
      maxlength: [5000, 'Message is too long'],
    },
    inquiryType: {
      type: String,
      required: true,
      enum: INQUIRY_TYPES,
      default: 'Book a free consultation',
    },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: 'new',
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    internalNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Internal notes are too long'],
      default: '',
    },
    meta: {
      ipAddress: { type: String, default: null },
      userAgent: { type: String, default: null },
      sourcePage: { type: String, default: null },
    },
  },
  {
    timestamps: true,
  }
);

inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ status: 1, inquiryType: 1, createdAt: -1 });
inquirySchema.index({ workEmail: 1, createdAt: -1 });

export const Inquiry = mongoose.model('Inquiry', inquirySchema);