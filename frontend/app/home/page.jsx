'use client'

import React, { useEffect } from 'react';
import Footer from 'app/footer/page';
import Navbar from 'app/navbar/page';
import Banner from 'app/banner/page';
import ProductCard from 'app/productcard/page';
import { useDispatch, useSelector } from 'react-redux';
import { getproduct } from 'app/features/products/productSlice';
import Loader from 'app/loader/page';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';

const Home = () => {

  const router = useRouter();
  const dispatch = useDispatch();

  const { product = [], loading, error } = useSelector((state) => state.product);
  const { user } = useSelector((state) => state.user);


  // 🔥 fetch products
  useEffect(() => {
    dispatch(getproduct({ keyword: '' }));
  }, [dispatch]);


  // 🔥 error handling
  useEffect(() => {
    if (error) {
      toast.error(typeof error === 'string' ? error : error.message || 'Something went wrong');
    }
  }, [error]);


  // 🔥 ROLE-BASED REDIRECT (IMPORTANT)
  useEffect(() => {

    if (!user) return;

    if (user.role === "admin") {
      router.push('/admin/dashboard');
    }

    if (user.role === "supplier") {
      router.push('/supplier/dashboard');
    }

  }, [user]);


  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <>
          <Navbar />
          <Banner />

          <div className="p-8 mt-12 flex flex-col items-center text-gray-800">

            <h2 className="text-4xl font-semibold mb-8 text-center">
              Trending Now
            </h2>

            {/* ✅ EMPTY STATE */}
            {product.length === 0 ? (
              <p className="text-gray-500 text-lg">No products found</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6 w-full max-w-[1200px]">

                {product.map((p) => (
                  <ProductCard product={p} key={p._id} />
                ))}

              </div>
            )}

          </div>

          <Footer />
        </>
      )}
    </>
  );
};

export default Home;