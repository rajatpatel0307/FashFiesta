import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

axios.defaults.baseURL = "http://localhost:5000/api";
axios.defaults.withCredentials = true;

// ✅ Error helper
const extractError = (error, fallback) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  fallback;


// ================= PRODUCTS =================

export const fetchAdminProducts = createAsyncThunk(
  'admin/fetchAdminProducts',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get('/product/getAdminProducts');
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to fetch products"));
    }
  }
);

export const uploadProducts = createAsyncThunk(
  'admin/uploadProducts',
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await axios.post('/product/addproduct', productData);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to create product"));
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'admin/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(`/product/deleteproduct/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to delete product"));
    }
  }
);

export const updateProduct = createAsyncThunk(
  'admin/updateProduct',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(`/product/updateproduct/${id}`, formData);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to update product"));
    }
  }
);


// ================= USERS =================

export const fetchAllUsers = createAsyncThunk(
  'admin/fetchAllUsers',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get('/user/getUsersList');
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to fetch users"));
    }
  }
);

export const deleteuser = createAsyncThunk(
  'admin/deleteuser',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(`/user/deleteUser/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to delete user"));
    }
  }
);

export const getSingleUser = createAsyncThunk(
  'admin/getSingleUser',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/user/getSingleUser/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to fetch user"));
    }
  }
);

export const updateUserRole = createAsyncThunk(
  'admin/updateUserRole',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(`/user/updateUserRole/${id}`, formData);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to update user"));
    }
  }
);


// ================= ORDERS =================

export const fetchAllOrders = createAsyncThunk(
  'admin/fetchAllOrders',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get('/order/getAllOrders');
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to fetch orders"));
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'admin/updateOrderStatus',
  async ({ orderId, status }, thunkAPI) => {
    try {
      const { data } = await axios.put(`/order/updateOrderStatus/${orderId}`, { status });
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Error updating order'
      );
    }
  }
);

export const deleteOrder = createAsyncThunk(
  'admin/deleteOrder',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(`/order/deleteOrder/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to delete order"));
    }
  }
);


// ================= REVIEWS =================

export const fetchAllReviews = createAsyncThunk(
  'admin/fetchAllReviews',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get('/product/getProductReviews');
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to fetch reviews"));
    }
  }
);

export const deleteReviews = createAsyncThunk(
  'admin/deleteReviews',
  async ({ productId, reviewId }, { rejectWithValue }) => {
    try {
      const { data } = await axios.delete(
        `/product/deleteReview/${productId}/${reviewId}`
      );
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to delete review"));
    }
  }
);

export const fetchSingleProductReviews = createAsyncThunk(
  'admin/fetchSingleProductReviews',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/product/getSingleProductReviews/${productId}`);
      return data;
    } catch (error) {
      return rejectWithValue(extractError(error, "Failed to fetch reviews"));
    }
  }
);


// ================= SLICE =================

const adminSlice = createSlice({
  name: 'admin',

  initialState: {
    products: [],
    users: [],
    orders: [],
    reviews: [],
    product: {},
    user: {},
    order: {},
    review: {},
    totalAmount: 0,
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
    clearmessage: (state) => {
      state.message = null;
    },
  },

  extraReducers: (builder) => {

    builder
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.products = action.payload.products || [];
      })

      .addCase(uploadProducts.fulfilled, (state, action) => {
        state.products.push(action.payload.product);
        state.success = true;
      })

      .addCase(deleteProduct.fulfilled, (state, action) => {
        const id = action.payload.deletedProductId;
        state.products = state.products.filter(p => p._id !== id);
      })

      .addCase(updateProduct.fulfilled, (state, action) => {
        const updated = action.payload.product;
        state.products = state.products.map(p =>
          p._id === updated._id ? updated : p
        );
      })

      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.users = action.payload.users || [];
      })

      .addCase(deleteuser.fulfilled, (state, action) => {
        const id = action.payload.deletedUserId;
        state.users = state.users.filter(u => u._id !== id);
      })

      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.orders = action.payload.orders || [];
        state.totalAmount = state.orders.reduce(
          (sum, o) => sum + (o.totalPrice || 0),
          0
        );
      })

      .addCase(deleteOrder.fulfilled, (state, action) => {
        const id = action.payload.deletedOrderId;
        state.orders = state.orders.filter(o => o._id !== id);
      })

      .addCase(fetchAllReviews.fulfilled, (state, action) => {
        state.reviews = action.payload.reviews || [];
      })

      .addCase(deleteReviews.fulfilled, (state, action) => {
        const id = action.payload.deletedReviewId;
        state.reviews = state.reviews.filter(r => r._id !== id);
      });
  },
});

export const { removeError, removeSuccess, clearmessage } = adminSlice.actions;
export default adminSlice.reducer;