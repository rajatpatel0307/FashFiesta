'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { IconEyeOff, IconCheck, IconEye, IconLoader3 } from '@tabler/icons-react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { register, removeError, removeSuccess } from '../features/user/userSlice';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';


// ✅ Validation
const signupSchema = Yup.object().shape({
  name: Yup.string().required('Please enter name'),
  email: Yup.string().email('Invalid email').required('Please enter a valid email'),
  password: Yup.string().min(6, 'Minimum 6 characters').required('Please enter a password'),
  confirmPassword: Yup.string()
    .required('Please confirm your password')
    .oneOf([Yup.ref('password')], 'Passwords must match'),
});


const RegisterUser = () => {

  const router = useRouter();
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { error, success, loading } = useSelector((state) => state.user);


  const signupForm = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      image: '',
    },

    validationSchema: signupSchema,

    onSubmit: (values) => {
      const dataToSend = {
        name: values.name,
        email: values.email,
        password: values.password,
        avatar: values.image,
      };

      dispatch(register(dataToSend));
    },
  });


  // ✅ HANDLE RESPONSE
  useEffect(() => {

    if (error) {
      toast.error(typeof error === 'string' ? error : error.message || 'Something went wrong');
      dispatch(removeError()); // 🔥 fix
    }

    if (success) {
      toast.success('Registered successfully!');

      signupForm.resetForm();

      dispatch(removeSuccess()); // 🔥 prevent repeat

      // 🔥 better UX
      router.push('/login');
    }

  }, [error, success, dispatch, router]);


  // ✅ IMAGE UPLOAD
  const uploadImage = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onloadend = () => {
      signupForm.setFieldValue('image', reader.result);
    };

    reader.onerror = () => {
      toast.error('Image upload failed');
    };
  };


  return (
    <div className="min-h-screen flex justify-center items-center px-4 bg-gray-100">

      <div className="w-full max-w-md px-6 py-6 rounded-2xl shadow-2xl bg-white">

        {/* PROFILE IMAGE */}
        <div className="text-center mb-4">
          <label
            htmlFor="image"
            className="relative w-24 h-24 mx-auto rounded-full overflow-hidden shadow-md cursor-pointer block group hover:scale-105 transition"
          >
            <img
              src={signupForm.values.image || '/images/assest/signin.png'}
              alt="Profile"
              className="w-full h-full object-cover"
            />
            <input
              type="file"
              id="image"
              accept="image/*"
              className="hidden"
              onChange={uploadImage}
            />
          </label>
        </div>

        {/* FORM */}
        <form className="space-y-4" onSubmit={signupForm.handleSubmit}>

          {/* NAME */}
          <div>
            <label className="block text-sm mb-1">Full Name</label>
            <input
              type="text"
              name="name"
              onChange={signupForm.handleChange}
              value={signupForm.values.name}
              className="w-full px-3 py-2 border rounded-md"
            />
            {signupForm.touched.name && signupForm.errors.name && (
              <p className="text-xs text-red-600">{signupForm.errors.name}</p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              name="email"
              onChange={signupForm.handleChange}
              value={signupForm.values.email}
              className="w-full px-3 py-2 border rounded-md"
            />
            {signupForm.touched.email && signupForm.errors.email && (
              <p className="text-xs text-red-600">{signupForm.errors.email}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm mb-1">Password</label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                onChange={signupForm.handleChange}
                value={signupForm.values.password}
                className="w-full px-3 py-2 border rounded-md"
              />

              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? <IconEye size={20} /> : <IconEyeOff size={20} />}
              </span>
            </div>

            {signupForm.touched.password && signupForm.errors.password && (
              <p className="text-xs text-red-600">{signupForm.errors.password}</p>
            )}
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="block text-sm mb-1">Confirm Password</label>

            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                onChange={signupForm.handleChange}
                value={signupForm.values.confirmPassword}
                className="w-full px-3 py-2 border rounded-md"
              />

              <span
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showConfirmPassword ? <IconEye size={18} /> : <IconEyeOff size={18} />}
              </span>
            </div>

            {signupForm.touched.confirmPassword && signupForm.errors.confirmPassword && (
              <p className="text-xs text-red-600">{signupForm.errors.confirmPassword}</p>
            )}
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gray-800 text-white rounded-md flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <IconLoader3 className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <IconCheck />
                Sign Up
              </>
            )}
          </button>

          {/* REDIRECT */}
          <p className="text-center text-sm mt-3">
            Already have an account?
            <Link href="/login" className="text-blue-600 ml-1">
              Sign In
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
};

export default RegisterUser;