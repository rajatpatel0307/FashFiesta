'use client'

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getSupplierProducts,
  markOutOfStock
} from '../../features/products/productSlice'; 
import { useRouter } from 'next/navigation';

const SupplierProducts = () => {

  const dispatch = useDispatch();
  const router = useRouter();

  // ✅ FIXED state name
  const { product } = useSelector(state => state.product);

  useEffect(() => {
    dispatch(getSupplierProducts());
  }, [dispatch]);

  return (
    <div className="p-10">
      <h2 className="text-2xl mb-6">My Products</h2>

      {product?.map((p) => (
        <div key={p._id} className="border p-4 mb-4 rounded">

          <h3 className="font-bold">{p.name}</h3>
          <p>Stock: {p.stock}</p>

          <div className="flex gap-2 mt-2">

            <button
              onClick={() => router.push(`/supplier/edit-product/${p._id}`)}
              className="bg-blue-500 text-white px-3 py-1 rounded"
            >
              Edit
            </button>

            <button
              onClick={() => dispatch(markOutOfStock(p._id))}
              className="bg-red-500 text-white px-3 py-1 rounded"
            >
              Out of Stock
            </button>

          </div>

        </div>
      ))}
    </div>
  );
};

export default SupplierProducts;