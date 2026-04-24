import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

axios.defaults.baseURL = "http://localhost:5000/api";
axios.defaults.withCredentials = true;

const extractError = (error, fallback) =>
  error.response?.data?.message || error.response?.data?.error || fallback;


// ================= REGISTER =================
export const register = createAsyncThunk("user/register", async (userdata, { rejectWithValue }) => {
  try {
    const response = await axios.post("/user/auth/register", userdata); // ✅ FIXED
    return response.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Registration failed"));
  }
});


// ================= LOGIN =================
export const login = createAsyncThunk("user/login", async (userdata, { rejectWithValue }) => {
  try {
    const response = await axios.post("/user/auth/login", userdata); // ✅ FIXED
    return response.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Login failed"));
  }
});


// ================= LOAD USER =================
export const loadUser = createAsyncThunk("user/loadUser", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get("/user/me"); // ✅ FIXED
    return response.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Failed to load profile"));
  }
});


// ================= LOGOUT =================
export const logout = createAsyncThunk("user/logout", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.post("/user/auth/logout"); // ✅ FIXED
    return response.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Logout failed"));
  }
});


// ================= UPDATE PROFILE =================
export const updateUser = createAsyncThunk("user/update", async (userdata, { rejectWithValue }) => {
  try {
    const response = await axios.put("/user/me/profile", userdata); // ✅ FIXED
    return response.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Profile update failed"));
  }
});


// ================= FORGOT PASSWORD =================
export const requestResetPassword = createAsyncThunk("user/requestResetPassword", async (userdata, { rejectWithValue }) => {
  try {
    const response = await axios.post("/user/auth/password/forgot", userdata); // ✅ FIXED
    return response.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Request reset password failed"));
  }
});


// ================= UPDATE PASSWORD =================
export const updatePassword = createAsyncThunk("user/updatePassword", async (userdata, { rejectWithValue }) => {
  try {
    const response = await axios.put("/user/me/password", userdata); // ✅ FIXED
    return response.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Password update failed"));
  }
});


// ================= RESET PASSWORD =================
export const resetPassword = createAsyncThunk(
  'user/resetPassword',
  async ({ token, password, confirmPassword }, thunkAPI) => {
    try {
      const { data } = await axios.put(
        `/user/auth/password/reset/${token}`, // ✅ FIXED
        { password, confirmPassword }
      );
      return data.message;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Reset failed'
      );
    }
  }
);


// ================= SLICE =================
const userSlice = createSlice({
  name: "user",
  initialState: {
    loading: false,
    error: null,
    user: null,
    isAuthenticated: false,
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
    resetUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },

  extraReducers: (builder) => {
    const setPending = (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    };

    const setRejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    };

    builder

      // REGISTER
      .addCase(register.pending, setPending)
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);
        state.success = true;
      })
      .addCase(register.rejected, setRejected)

      // LOGIN
      .addCase(login.pending, setPending)
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);
        state.success = true;
      })
      .addCase(login.rejected, setRejected)

      // LOAD USER
      .addCase(loadUser.pending, setPending)
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);
      })
      .addCase(loadUser.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      })

      // LOGOUT
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })

      // UPDATE USER
      .addCase(updateUser.fulfilled, (state, action) => {
        state.user = action.payload?.user || state.user;
        state.success = true;
      })

      // RESET PASSWORD
      .addCase(requestResetPassword.fulfilled, (state, action) => {
        state.success = true;
        state.message = action.payload?.message;
      });
  },
});


export const { removeError, removeSuccess, resetUser } = userSlice.actions;
export default userSlice.reducer;