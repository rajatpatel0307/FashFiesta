import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

axios.defaults.baseURL = "http://localhost:5000/api";
axios.defaults.withCredentials = true;

// helper
const extractError = (error, fallback) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  fallback;


// ================= GET SUPPLIER PRODUCTS =================
export const fetchSupplierProducts = createAsyncThunk(
  "supplier/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get("/product/supplier/products");
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to fetch products"));
    }
  }
);


// ================= ADD PRODUCT =================
export const addSupplierProduct = createAsyncThunk(
  "supplier/addProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        "/product/supplier/product",
        productData
      );
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to add product"));
    }
  }
);


// ================= UPDATE PRODUCT =================
export const updateSupplierProduct = createAsyncThunk(
  "supplier/updateProduct",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(
        `/product/supplier/product/${id}`,
        formData
      );
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to update product"));
    }
  }
);


// ================= MARK OUT OF STOCK =================
export const markOutOfStock = createAsyncThunk(
  "supplier/outOfStock",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(
        `/product/supplier/product/outofstock/${id}`
      );
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to update stock"));
    }
  }
);


// ================= SLICE =================
const supplierSlice = createSlice({
  name: "supplier",

  initialState: {
    products: [],
    loading: false,
    error: null,
    success: false,
    message: null
  },

  reducers: {
    removeError: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.success = false;
    },
    clearMessage: (state) => {
      state.message = null;
    }
  },

  extraReducers: (builder) => {

    // ===== FETCH PRODUCTS =====
    builder
      .addCase(fetchSupplierProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSupplierProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products || [];
      })
      .addCase(fetchSupplierProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });


    // ===== ADD PRODUCT =====
    builder
      .addCase(addSupplierProduct.fulfilled, (state, action) => {
        state.products.push(action.payload.product);
        state.success = true;
      })
      .addCase(addSupplierProduct.rejected, (state, action) => {
        state.error = action.payload;
      });


    // ===== UPDATE PRODUCT =====
    builder
      .addCase(updateSupplierProduct.fulfilled, (state, action) => {
        const updated = action.payload.updatedproduct;

        state.products = state.products.map((p) =>
          p._id === updated._id ? updated : p
        );

        state.success = true;
      })
      .addCase(updateSupplierProduct.rejected, (state, action) => {
        state.error = action.payload;
      });


    // ===== OUT OF STOCK =====
    builder
      .addCase(markOutOfStock.fulfilled, (state, action) => {
        const updated = action.payload.product;

        state.products = state.products.map((p) =>
          p._id === updated._id ? updated : p
        );

        state.success = true;
      })
      .addCase(markOutOfStock.rejected, (state, action) => {
        state.error = action.payload;
      });

  }
});


// EXPORT
export const {
  removeError,
  removeSuccess,
  clearMessage
} = supplierSlice.actions;

export default supplierSlice.reducer;