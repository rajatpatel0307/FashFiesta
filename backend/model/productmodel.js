import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true
  },
  name: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true
  }
}, { timestamps: true });


const productSchema = new mongoose.Schema({

  name: {
    type: String,
    required: [true, "Please Enter Product Name"],
    trim: true,
    maxlength: [100, "Product name cannot exceed 100 characters"]
  },

  description: {
    type: String,
    required: [true, "Please Enter Product Description"]
  },

  price: {
    type: Number,
    required: [true, "Please Enter Product Price"],
    max: [9999999, "Price cannot exceed 7 digits"]
  },

  ratings: {
    type: Number,
    default: 0
  },

  images: [
    {
      public_id: {
        type: String,
        required: true
      },
      url: {
        type: String,
        required: true
      }
    }
  ],

  category: {
    type: String,
    required: [true, "Please Enter Product Category"],
    index: true
  },

  stock: {
    type: Number,
    required: [true, "Please Enter Product Stock"],
    max: [99999, "Stock cannot exceed 5 digits"],
    default: 1
  },

  numOfReviews: {
    type: Number,
    default: 0
  },

  reviews: [reviewSchema],

  // 🔥 owner (admin or supplier)
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true
  },

  // 🔥 soft delete (recommended)
  isDeleted: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });


// 🔎 Hide deleted products by default
productSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: false });
  next();
});


export default mongoose.model('Product', productSchema);