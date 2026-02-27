"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

interface Recipe {
  id: number;
  title: string;
  description: string;
  image_url: string;
  dietary_type: string;
}

export default function FavoritesPage() {
  const [favoriteRecipes, setFavoriteRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. ดึงข้อมูล User จาก localStorage เพื่อเอาอีเมลมาใช้เป็น Key
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const userEmail = savedUser.email || "guest"; // ถ้าไม่ได้ล็อกอินให้ใช้ guest

    // 2. ดึงข้อมูลสูตรอาหารทั้งหมด
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes`)
      .then((res) => res.json())
      .then((allRecipes: Recipe[]) => {
        // 3. กรองเฉพาะเมนูที่ Email นี้เคยเลือกถูกใจไว้
        const likedRecipes = allRecipes.filter((recipe) => {
          // ใช้ Key เดียวกับตอนกดบันทึกที่ปุ่มหัวใจ
          return localStorage.getItem(`liked_${userEmail}_recipe_${recipe.id}`) === "true";
        });
        setFavoriteRecipes(likedRecipes);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10 border-b-4 pb-6">
          <h1 className="text-4xl font-black text-gray-900">❤️ เมนูที่ฉันถูกใจ</h1>
          <Link href="/" className="font-bold text-blue-600 hover:underline">⬅️ กลับหน้าหลัก</Link>
        </div>

        {loading ? (
          <p className="text-center text-2xl font-bold">กำลังดึงข้อมูลเมนูโปรด...</p>
        ) : favoriteRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {favoriteRecipes.map((recipe) => (
              <Link href={`/recipe/${recipe.id}`} key={recipe.id} className="bg-white rounded-3xl shadow-lg overflow-hidden border-2 border-gray-200 hover:border-red-400 transition-all">
                <div className="h-48 bg-gray-200">
                  <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-6">
                  <h2 className="text-2xl font-black text-gray-900 mb-2">{recipe.title}</h2>
                  <p className="text-gray-600 line-clamp-2 font-bold mb-4">{recipe.description}</p>
                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded-lg text-sm font-black uppercase">
                    {recipe.dietary_type}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border-4 border-dashed border-gray-300">
            <p className="text-3xl font-black text-gray-400 mb-6">คุณยังไม่มีเมนูที่ถูกใจเลย 🤍</p>
            <Link href="/" className="bg-red-500 text-white px-8 py-3 rounded-xl font-black shadow-lg hover:bg-red-600">
              ไปเลือกดูเมนูอาหาร
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}