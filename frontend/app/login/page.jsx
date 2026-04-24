'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { IconEye, IconEyeOff, IconLoader3 } from '@tabler/icons-react';
import { toast } from 'react-toastify';
import { login, removeError, removeSuccess } from '../features/user/userSlice';


// ✅ Validation schema
const loginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Please enter your email'),
  password: Yup.string().required('Please enter your password'),
});


const Login = () => {

  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const router = useRouter();

  const { error, loading, success, user } = useSelector(state => state.user);


  const loginForm = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: loginSchema,

    onSubmit: (values) => {
      dispatch(login(values));
    },
  });


  // ✅ handle response
  useEffect(() => {

    if (error) {
      toast.error(typeof error === 'string' ? error : error.message || "Something went wrong");
      dispatch(removeError()); // 🔥 important
    }

    if (success && user) {

      toast.success("Login successful!");

      // 🔥 ROLE BASED REDIRECT
      if (user.role === "admin") {
        router.push('/admin/dashboard');
      }
      else if (user.role === "supplier") {
        router.push('/supplier/dashboard');
      }
      else {
        router.push('/');
      }

      loginForm.resetForm();
      dispatch(removeSuccess()); // 🔥 prevent repeat
    }

  }, [error, success, user, dispatch, router]);


  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">

      <div className="w-full max-w-md p-6 bg-gray-50 border border-gray-200 rounded-2xl shadow-xl">

        {/* HEADER */}
        <div className="text-center mb-6">
          <img
            src="/images/assest/signin.png"
            alt="Sign In"
            className="w-20 h-20 mx-auto mb-3 rounded-full"
          />
          <h2 className="text-2xl font-bold text-gray-800">Welcome Back</h2>
          <p className="text-sm text-gray-500">Sign in to continue</p>
        </div>

        {/* FORM */}
        <form onSubmit={loginForm.handleSubmit} className="space-y-5">

          {/* EMAIL */}
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              name="email"
              onChange={loginForm.handleChange}
              onBlur={loginForm.handleBlur}
              value={loginForm.values.email}
              className="w-full px-4 py-3 border rounded-md"
              placeholder="you@example.com"
            />
            {loginForm.touched.email && loginForm.errors.email && (
              <p className="text-xs text-red-600">{loginForm.errors.email}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-sm">Password</label>
              <Link href="/forgotPassword" className="text-sm text-red-600">
                Forgot?
              </Link>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                onChange={loginForm.handleChange}
                onBlur={loginForm.handleBlur}
                value={loginForm.values.password}
                className="w-full px-4 py-3 border rounded-md"
              />

              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? <IconEye size={20} /> : <IconEyeOff size={20} />}
              </span>
            </div>

            {loginForm.touched.password && loginForm.errors.password && (
              <p className="text-xs text-red-600">{loginForm.errors.password}</p>
            )}
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gray-700 text-white rounded-md flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <IconLoader3 className="animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>

          {/* FOOTER */}
          <p className="text-center text-sm mt-3">
            Don’t have an account?
            <Link href="/signup" className="text-red-600 ml-1">
              Create Account
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
};

export default Login;