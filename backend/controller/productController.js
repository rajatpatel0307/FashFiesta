import handleasyncError from '../middlewear/handleasyncError.js';
import Model from '../model/productmodel.js';
import APIFunctionality from '../utils/apiFunctionality.js';
import cloudinaryModule from 'cloudinary';
import HandleError from '../utils/handleError.js';

const cloudinary = cloudinaryModule.v2;


// ================= CREATE PRODUCT =================
const createProduct = handleasyncError(async (req, res) => {
  let image = [];

  if (typeof req.body.image === 'string') {
    image.push(req.body.image);
  } else {
    image = req.body.image;
  }

  const imagelinks = [];

  for (let i = 0; i < image.length; i++) {
    const result = await cloudinary.uploader.upload(image[i], {
      folder: 'products'
    });

    imagelinks.push({
      public_id: result.public_id,
      url: result.secure_url
    });
  }

  req.body.image = imagelinks;

  // 🔑 Important (works for admin + supplier both)
  req.body.user = req.user.id;

  const product = await new Model(req.body).save();

  res.status(200).json({
    success: true,
    product
  });
});


// ================= GET ALL PRODUCTS =================
const getAllProduct = handleasyncError(async (req, res, next) => {
  const resultPerPage = 3;

  const apiFeature = new APIFunctionality(Model.find(), req.query)
    .search()
    .filter();

  const filterQuery = apiFeature.query.clone();
  const productcount = await filterQuery.countDocuments();

  const totalpages = Math.ceil(productcount / resultPerPage) || 1;
  const page = Number(req.query.page) || 1;

  if (page > totalpages) {
    return next(new HandleError("This page does not exist", 400));
  }

  apiFeature.pagination(resultPerPage);

  const product = await apiFeature.query;

  res.status(200).json({
    success: true,
    product,
    productcount,
    resultPerPage,
    totalpages,
    currentpage: page,
  });
});


// ================= UPDATE PRODUCT (ADMIN) =================
const updateproduct = handleasyncError(async (req, res, next) => {
  let product = await Model.findById(req.params.id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  let images = [];

  if (typeof req.body.image === 'string') {
    images.push(req.body.image);
  } else if (Array.isArray(req.body.image)) {
    images = req.body.image;
  }

  if (images.length > 0) {
    for (let i = 0; i < product.image.length; i++) {
      await cloudinary.uploader.destroy(product.image[i].public_id);
    }

    const imagelinks = [];

    for (let i = 0; i < images.length; i++) {
      const result = await cloudinary.uploader.upload(images[i], {
        folder: 'products'
      });

      imagelinks.push({
        public_id: result.public_id,
        url: result.secure_url
      });
    }

    req.body.image = imagelinks;
  }

  const updatedproduct = await Model.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    updatedproduct
  });
});


// ================= DELETE PRODUCT =================
const deleteproduct = handleasyncError(async (req, res, next) => {

  // 🚫 Supplier cannot delete
  if (req.user.role === "supplier") {
    return next(new HandleError("Suppliers cannot delete products", 403));
  }

  const product = await Model.findByIdAndDelete(req.params.id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  for (let i = 0; i < product.image.length; i++) {
    await cloudinary.uploader.destroy(product.image[i].public_id);
  }

  res.status(200).json({
    success: true,
    message: "Product deleted successfully"
  });
});


// ================= PRODUCT DETAILS =================
const getproductdetails = handleasyncError(async (req, res, next) => {
  const product = await Model.findById(req.params.id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    product
  });
});


// ================= SUPPLIER: GET OWN PRODUCTS =================
const getSupplierProducts = handleasyncError(async (req, res) => {
  const products = await Model.find({ user: req.user._id });

  res.status(200).json({
    success: true,
    products,
  });
});


// ================= SUPPLIER: UPDATE OWN PRODUCT =================
const updateSupplierProduct = handleasyncError(async (req, res, next) => {
  let product = await Model.findById(req.params.id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  // 🔐 ownership check
  if (product.user.toString() !== req.user._id.toString()) {
    return next(new HandleError("You can only edit your own product", 403));
  }

  const updatedproduct = await Model.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    updatedproduct,
  });
});


// ================= SUPPLIER: OUT OF STOCK =================
const markOutOfStock = handleasyncError(async (req, res, next) => {
  const product = await Model.findById(req.params.id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  if (product.user.toString() !== req.user._id.toString()) {
    return next(new HandleError("Not your product", 403));
  }

  product.stock = 0;
  await product.save();

  res.status(200).json({
    success: true,
    message: "Product marked as out of stock",
    product,
  });
});



const createReviewForProduct = handleasyncError(async (req, res, next) => {
  const { rating, comment, productId } = req.body;

  const product = await Model.findById(productId);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  const isReviewed = product.reviews.find(
    (rev) => rev.user.toString() === req.user._id.toString()
  );

  if (isReviewed) {
    product.reviews.forEach((rev) => {
      if (rev.user.toString() === req.user._id.toString()) {
        rev.rating = rating;
        rev.comment = comment;
      }
    });
  } else {
    product.reviews.push(review);
  }

  product.numOfReviews = product.reviews.length;

  product.ratings =
    product.reviews.reduce((acc, item) => item.rating + acc, 0) /
    product.reviews.length;

  await product.save();

  res.status(200).json({ success: true });
});


const getProductReviews = handleasyncError(async (req, res) => {
  const products = await Model.find();

  const reviews = products.flatMap(product =>
    product.reviews.map(r => ({
      ...r.toObject(),
      productId: product._id,
      productName: product.name
    }))
  );

  res.status(200).json({ success: true, reviews });
});

const getSingleProductReviews = handleasyncError(async (req, res, next) => {
  const product = await Model.findById(req.params.id);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    reviews: product.reviews
  });
});

const deleteReview = handleasyncError(async (req, res, next) => {
  const { productId, reviewId } = req.params;

  const product = await Model.findById(productId);

  if (!product) {
    return next(new HandleError("Product not found", 404));
  }

  product.reviews = product.reviews.filter(
    (rev) => rev._id.toString() !== reviewId
  );

  product.numOfReviews = product.reviews.length;

  product.ratings =
    product.reviews.length > 0
      ? product.reviews.reduce((acc, item) => acc + item.rating, 0) /
        product.reviews.length
      : 0;

  await product.save();

  res.status(200).json({
    success: true,
    message: "Review deleted"
  });
});

// const getAdminProducts = handleasyncError(async (req, res) => {
//   const products = await Model.find();

//   res.status(200).json({
//     success: true,
//     products,
//   });
// });

// ================= ADMIN: GET ALL PRODUCTS =================
const getAdminProducts = handleasyncError(async (req, res) => {
  const products = await Model.find();

  res.status(200).json({
    success: true,
    products,
  });
});




// ================= EXPORT =================
export {
  createProduct,
  getAllProduct,
  updateproduct,
  deleteproduct,
  getproductdetails,

  // 🔥 ADD THIS (YOU MISSED IT)
  getAdminProducts,

  // 🔥 ADD REVIEW SYSTEM
  createReviewForProduct,
  getProductReviews,
  deleteReview,
  getSingleProductReviews,

  // supplier
  getSupplierProducts,
  updateSupplierProduct,
  markOutOfStock
};