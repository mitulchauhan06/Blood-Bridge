import mongoose from 'mongoose';

const bloodStockSchema = new mongoose.Schema({
    hospitalId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hospital",
        required:true,
        unique: true,
    },
     
    
    A_positive: { type: Number, default: 0, min: 0 },
    A_negative: { type: Number, default: 0, min: 0 },

    B_positive: { type: Number, default: 0, min: 0 },
    B_negative: { type: Number, default: 0, min: 0 },

    AB_positive: { type: Number, default: 0, min: 0 },
    AB_negative: { type: Number, default: 0, min: 0 },

    O_positive: { type: Number, default: 0, min: 0 },
    O_negative: { type: Number, default: 0, min: 0 },
  },

  { timestamps: true

  }


);

bloodStockSchema.index({ hospitalId: 1 }, { unique: true});

export default mongoose.model('BloodStock' , bloodStockSchema);