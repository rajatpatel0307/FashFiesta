import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

axios.defaults.baseURL = "http://localhost:5000/api";

// ================= ADD TO CART =================
export const addtoCart = createAsyncThunk(
  "cart/addtoCart",
  async ({ id, quantity }, { rejectWithValue }) => {
    try {
      const { data } = await axios.get(`/product/products/${id}`); // ✅ FIXED

      return {
        product: data.product._id,
        name: data.product.name,
        price: data.product.price,
        image: data.product.image[0]?.url,
        stock: data.product.stock,
        quantity,
      };

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add product to cart"
      );
    }
  }
);


// ================= SLICE =================
const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cartItems:
      typeof window !== "undefined" && localStorage.getItem("cartItems")
        ? JSON.parse(localStorage.getItem("cartItems"))
        : [],

    shippingInfo:
      typeof window !== "undefined" && localStorage.getItem("shippingInfo")
        ? JSON.parse(localStorage.getItem("shippingInfo"))
        : {},

    loading: false,
    success: false,
    error: null,
    message: null,
  },

  reducers: {
    removeError: (state) => {
      state.error = null;
    },

    removeMessage: (state) => {
      state.message = null;
    },

    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.product !== action.payload
      );

      localStorage.setItem("cartItems", JSON.stringify(state.cartItems));
    },

    clearCart: (state) => {
      state.cartItems = [];
      localStorage.removeItem("cartItems");
      localStorage.removeItem("shippingInfo");
    },

    saveShippingInfo: (state, action) => {
      state.shippingInfo = action.payload;
      localStorage.setItem("shippingInfo", JSON.stringify(state.shippingInfo));
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(addtoCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(addtoCart.fulfilled, (state, action) => {
        const item = action.payload;

        const existItem = state.cartItems.find(
          (i) => i.product === item.product
        );

        if (existItem) {
          existItem.quantity = item.quantity;
          state.message = `Updated ${item.name} quantity`;
        } else {
          state.cartItems.push(item);
          state.message = `${item.name} added to cart`;
        }

        state.loading = false;
        state.success = true;

        localStorage.setItem("cartItems", JSON.stringify(state.cartItems));
      })

      .addCase(addtoCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});


export const {
  removeError,
  removeMessage,
  removeFromCart,
  saveShippingInfo,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;