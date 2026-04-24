import express from 'express';
const router = express.Router();

import {
  createProduct,
  getAllProduct,
  updateproduct,
  deleteproduct,
  getproductdetails,
  getAdminProducts,
  createReviewForProduct,
  getProductReviews,
  deleteReview,
  getSingleProductReviews,
  getSupplierProducts,
  updateSupplierProduct,
  markOutOfStock
} from '../controller/productController.js';

import { verifyUserAuth, rolebasedAccess } from '../middlewear/userAuth.js';


// ================= PUBLIC ROUTES =================

// get all products
router.get('/products', getAllProduct);

// get single product
router.get('/products/:id', getproductdetails);


// ================= USER ROUTES =================

// add review
router.put('/review', verifyUserAuth, createReviewForProduct);


// ================= ADMIN ROUTES =================

router.post(
  '/admin/product',
  verifyUserAuth,
  rolebasedAccess('admin'),
  createProduct
);

router.get(
  '/admin/products',
  verifyUserAuth,
  rolebasedAccess('admin'),
  getAdminProducts
);

router.put(
  '/admin/product/:id',
  verifyUserAuth,
  rolebasedAccess('admin'),
  updateproduct
);

router.delete(
  '/admin/product/:id',
  verifyUserAuth,
  rolebasedAccess('admin'),
  deleteproduct
);

// reviews (admin)
router.get(
  '/admin/reviews',
  verifyUserAuth,
  rolebasedAccess('admin'),
  getProductReviews
);

router.get(
  '/admin/reviews/:id',
  verifyUserAuth,
  rolebasedAccess('admin'),
  getSingleProductReviews
);

router.delete(
  '/admin/review/:productId/:reviewId',
  verifyUserAuth,
  rolebasedAccess('admin'),
  deleteReview
);


// ================= SUPPLIER ROUTES =================

router.post(
  '/supplier/product',
  verifyUserAuth,
  rolebasedAccess('supplier'),
  createProduct
);

router.get(
  '/supplier/products',
  verifyUserAuth,
  rolebasedAccess('supplier'),
  getSupplierProducts
);

router.put(
  '/supplier/product/:id',
  verifyUserAuth,
  rolebasedAccess('supplier'),
  updateSupplierProduct
);

router.put(
  '/supplier/product/outofstock/:id',
  verifyUserAuth,
  rolebasedAccess('supplier'),
  markOutOfStock
);


export default router;