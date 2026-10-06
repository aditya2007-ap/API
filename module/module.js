import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
  },
  email: {
    type: String,
  },
  password: {
    type: String,
    default: String,
  },
  type: {
    type: String,
  },
  phone: {
    type: String,
  },
  location: {
    type: String,
  },
  bio: {
    type: String,
  },
  profile: {
    type: String,
  },
  headline: {
    type: String,
  },
  rate: {
    type: String,
  },
  skill: {
    type: String,
  },
  company: {
    type: String,
  },
  department: {
    type: String,
  },
  credit: {
    type: Number,
  },
  status: {
    type: String,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

export const userModel = mongoose.model("users", userSchema);

// PROJECT MODEL

const projectSchema = new mongoose.Schema({
  clientId: {
    type: String
  },
  client: {
    type: String
  },
  title: {
    type: String
  },
  desc: {
    type: String
  },
  description: {
    type: String
  },
  budget: {
    type: String
  },
  time: {
    type: String
  },
  duration: {
    type: String
  },
  timeline: {
    type: String
  },
  status: {
    type: mongoose.Schema.Types.Mixed,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

export const projectModel = mongoose.model("projects", projectSchema)

// PLANS MODEL

const masterPlansSchema = new mongoose.Schema({
  name: String,
  price: String,
  credits: String,
  tagline: String,
  features: String,
  popular: {
    type: Boolean,
    default: false
  },
  status: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }

})

export const masterPlansModel = mongoose.model('plans', masterPlansSchema)

// SUBSCRIPTION MODEL

const subscriptionSchema = new mongoose.Schema({
 
  userId:String,
  planId:String,
  status:{
    type: Boolean,
    default: true
  },
   createdAt: {
    type: Date,
    default: Date.now
  }

})
export const subscriptionModel = mongoose.model('subscriptions',subscriptionSchema)

// BIDS MODEL

const bidsSchema = new mongoose.Schema({
  userId: String,
  projectId: String,
  amount: String,
  message: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})
export const bidsModel = mongoose.model('bids', bidsSchema)

// CHAT / MESSAGES MODEL
const chatMessageSchema = new mongoose.Schema({
  projectId: {
    type: String,
    required: true
  },
  bidId: {
    type: String
  },
  senderId: {
    type: String,
    required: true
  },
  senderName: {
    type: String,
    default: 'User'
  },
  senderRole: {
    type: String,
    default: 'user'
  },
  receiverId: {
    type: String
  },
  message: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});
export const chatMessageModel = mongoose.models.chatMessages || mongoose.model('chatMessages', chatMessageSchema);

// TESTIMONIAL MODEL
const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  role: { type: String, default: '' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, required: true, trim: true },
  avatar: { type: String, default: '' },
  isApproved: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
export const testimonialModel = mongoose.models.testimonials || mongoose.model('testimonials', testimonialSchema);

