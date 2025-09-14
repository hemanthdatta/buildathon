import mongoose, { Schema, Document } from 'mongoose';

// Customer interface
interface ICustomer extends Document {
  customer_id: string;
  name: string;
  contact: string;
  language?: string;
  enrolled_policies: {
    policy_name: string;
    policy_id: string;
    contract_end_date: string;
    payment_status: string;
    premium: string;
  }[];
  other_available_policies: string[];
  referral_details?: {
    has_referred: boolean;
    referral_code: string;
    reward_program_details: string;
  };
  created_at: Date;
  updated_at: Date;
}

const CustomerSchema: Schema = new Schema({
  customer_id: { 
    type: String, 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  contact: { 
    type: String, 
    required: true 
  },
  language: { 
    type: String, 
    default: 'English' 
  },
  enrolled_policies: [{
    policy_name: { type: String, required: true },
    policy_id: { type: String, required: true },
    contract_end_date: { type: String, required: true },
    payment_status: { type: String, required: true },
    premium: { type: String, required: true }
  }],
  other_available_policies: [String],
  referral_details: {
    has_referred: { type: Boolean, default: false },
    referral_code: String,
    reward_program_details: String
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Conversation Note interface
interface IConversationNote extends Document {
  customer_id: string;
  note: string;
  customer_status?: string;
  next_followup_date?: string;
  followup_focus?: string;
  created_at: Date;
}

const ConversationNoteSchema: Schema = new Schema({
  customer_id: { 
    type: String, 
    required: true,
    ref: 'Customer'
  },
  note: { 
    type: String, 
    required: true 
  },
  customer_status: String,
  next_followup_date: String,
  followup_focus: String,
}, {
  timestamps: { createdAt: 'created_at', updatedAt: false }
});

// Generated Ad interface
interface IGeneratedAd extends Document {
  user_id: string;
  policies_data: any;
  dashboard_data: any;
  leads_and_news: any;
  ad_length: string;
  platform: string;
  image_prompt: string;
  ad_caption: string;
  created_at: Date;
}

const GeneratedAdSchema: Schema = new Schema({
  user_id: { 
    type: String, 
    required: true 
  },
  policies_data: { 
    type: Schema.Types.Mixed, 
    default: {} 
  },
  dashboard_data: { 
    type: Schema.Types.Mixed, 
    default: {} 
  },
  leads_and_news: { 
    type: Schema.Types.Mixed, 
    default: {} 
  },
  ad_length: { 
    type: String, 
    enum: ['short', 'medium', 'long'], 
    default: 'medium' 
  },
  platform: { 
    type: String, 
    enum: ['Facebook', 'Instagram', 'LinkedIn', 'X', 'General'], 
    default: 'Facebook' 
  },
  image_prompt: { 
    type: String, 
    required: true 
  },
  ad_caption: { 
    type: String, 
    required: true 
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: false }
});

// Policy interface
interface IPolicy extends Document {
  policy_name: string;
  policy_id: string;
  description: string;
  premium_range: string;
  category: string;
  popularity_score: number;
  created_at: Date;
  updated_at: Date;
}

const PolicySchema: Schema = new Schema({
  policy_name: { 
    type: String, 
    required: true 
  },
  policy_id: { 
    type: String, 
    required: true, 
    unique: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  premium_range: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    required: true,
    enum: ['Health', 'Life', 'Auto', 'Travel', 'Home', 'Other']
  },
  popularity_score: { 
    type: Number, 
    default: 0 
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
export const ConversationNote = mongoose.model<IConversationNote>('ConversationNote', ConversationNoteSchema);
export const GeneratedAd = mongoose.model<IGeneratedAd>('GeneratedAd', GeneratedAdSchema);
export const Policy = mongoose.model<IPolicy>('Policy', PolicySchema);

export { ICustomer, IConversationNote, IGeneratedAd, IPolicy };
