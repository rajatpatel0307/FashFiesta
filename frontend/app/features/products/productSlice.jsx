import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

axios.defaults.withCredentials = true;

const BASE_URL = 'http://localhost:5000/api/product';


// ================= CREATE PRODUCT (SUPPLIER + ADMIN) =================
export const createProduct = createAsyncThunk(
  "product/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/supplier/product`, // ✅ supplier route
        productData
      );

      return data;

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create product"
      );
    }
  }
);

export const getSupplierProducts = createAsyncThunk(
  "product/getSupplierProducts",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(
        "http://localhost:5000/api/product/supplier/products"
      );
      return data.products;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const markOutOfStock = createAsyncThunk(
  "product/markOutOfStock",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(
        `http://localhost:5000/api/product/supplier/product/outofstock/${id}`
      );
      return data.product;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);




// ================= GET PRODUCTS =================
export const getproduct = createAsyncThunk(
  "product/getproduct",
  async ({ keyword = "", page = 1, category = "" }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();

      if (keyword) queryParams.append("keyword", keyword);
      if (category) queryParams.append("category", category);
      queryParams.append("page", page);

      const { data } = await axios.get(
        `${BASE_URL}/products?${queryParams.toString()}`
      );

      return data;

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch products"
      );
    }
  }
);


// ================= PRODUCT DETAILS =================
export const getproductDetails = createAsyncThunk(
  'product/getproductDetails',
  async (id, thunkAPI) => {
    try {
      const { data } = await axios.get(`${BASE_URL}/products/${id}`);
      return data;

    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product details'
      );
    }
  }
);


// ================= CREATE REVIEW =================
export const createReview = createAsyncThunk(
  'product/createReview',
  async ({ rating, comment, productId }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(
        `${BASE_URL}/review`,
        { rating, comment, productId }
      );

      return data;

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Error adding review'
      );
    }
  }
);


// ================= SLICE =================
const ProductSlice = createSlice({
  name: 'product',

  initialState: {
    product: [],
    productDetails: null,
    productCount: 0,
    loading: false,
    error: null,
    resultPerPage: 0,
    totalpages: 0,

    // 🔥 create product
    createLoading: false,
    createSuccess: false,

    reviewLoading: false,
    reviewSuccess: false,
  },

  reducers: {
    removeError: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.reviewSuccess = false;
      state.createSuccess = false;
    },
  },

  extraReducers: (builder) => {
    builder

      // ===== CREATE PRODUCT =====
      .addCase(createProduct.pending, (state) => {
        state.createLoading = true;
      })
      .addCase(createProduct.fulfilled, (state) => {
        state.createLoading = false;
        state.createSuccess = true;
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.createLoading = false;
        state.error = action.payload;
      })

      .addCase(getSupplierProducts.fulfilled, (state, action) => {
        state.product = action.payload;
      })

      .addCase(markOutOfStock.fulfilled, (state, action) => {
        const updated = action.payload;

        state.product = state.product.map(p =>
          p._id === updated._id ? updated : p
        );
      })


      // ===== PRODUCT LIST =====
      .addCase(getproduct.pending, (state) => {
        state.loading = true;
      })
      .addCase(getproduct.fulfilled, (state, action) => {
        state.loading = false;
        state.product = action.payload.product || [];
        state.productCount = action.payload.productcount || 0;
        state.resultPerPage = action.payload.resultPerPage || 0;
        state.totalpages = action.payload.totalpages || 0;
      })
      .addCase(getproduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })


      // ===== PRODUCT DETAILS =====
      .addCase(getproductDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(getproductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.productDetails = action.payload.product;
      })
      .addCase(getproductDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })


      // ===== REVIEW =====
      .addCase(createReview.pending, (state) => {
        state.reviewLoading = true;
      })
      .addCase(createReview.fulfilled, (state) => {
        state.reviewLoading = false;
        state.reviewSuccess = true;
      })
      .addCase(createReview.rejected, (state, action) => {
        state.reviewLoading = false;
        state.error = action.payload;
      });
  },
});

export const { removeError, removeSuccess } = ProductSlice.actions;
export default ProductSlice.reducer;