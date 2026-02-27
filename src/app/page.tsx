"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Recipe {
  id: number;
  title: string;
  description: string;
  image_url: string;
  calories: number;
  prep_time: number;
  cook_time: number;
  dietary_type: string;
}

export default function Home() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    // ดึงข้อมูล User จาก LocalStorage
    const savedUser = localStorage.getItem("user");
    let userEmail = "";

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setCurrentUser(parsedUser);
      userEmail = parsedUser.email; // เก็บอีเมลไว้สำหรับดึงข้อมูล
    }

    // 🌟 ดึงข้อมูล Recipes โดยส่ง Email ไปด้วยเพื่อกรองข้อมูล
    const fetchUrl = userEmail 
      ? `${process.env.NEXT_PUBLIC_API_URL}/recipes?email=${userEmail}` 
      : `${process.env.NEXT_PUBLIC_API_URL}/recipes`;

    fetch(fetchUrl)
      .then((res) => res.json())
      .then((data) => {
        setRecipes(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching recipes:", error);
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setCurrentUser(null);
    setRecipes([]); // เคลียร์สูตรอาหารเมื่อออกจากระบบ
    router.refresh();
  };

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "All" || recipe.dietary_type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <main className="min-h-screen p-8 bg-gray-50 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6 border-b border-gray-200 pb-8">
          <div>
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition cursor-pointer">
              <span className="text-4xl">🍽️</span>
              <h1 className="text-3xl font-black text-slate-800 tracking-tighter">MY COOKBOOK</h1>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {currentUser ? (
              <div className="flex items-center gap-4 bg-white p-2 pr-5 rounded-full shadow-sm border border-gray-200">
                {/* 🌟 จุดที่แก้ไข: ครอบ Link ให้กดไปหน้า Profile ได้ */}
                <Link href="/profile" className="flex items-center gap-3 hover:opacity-70 transition cursor-pointer">
                  <div className="w-10 h-10 bg-[#00c853] rounded-full flex items-center justify-center text-white font-black shadow-sm">
                    {currentUser.name ? currentUser.name[0].toUpperCase() : currentUser.email[0].toUpperCase()}
                  </div>
                  <span className="font-bold text-gray-800 hover:text-[#00c853] transition">
                    {currentUser.name || currentUser.email}
                  </span>
                </Link>
                {/* -------------------------------------------------- */}
                <button onClick={handleLogout} className="text-red-500 font-bold text-sm border-l border-gray-200 pl-4 hover:text-red-700 transition">
                  LOGOUT
                </button>
              </div>
            ) : (
              <Link href="/login" className="bg-gray-900 text-white px-8 py-2.5 rounded-full font-bold shadow-sm hover:bg-black transition-all">
                LOGIN
              </Link>
            )}

            <Link href="/favorites" className="bg-white border-2 border-pink-100 text-pink-500 hover:bg-pink-50 px-6 py-2.5 rounded-full font-bold shadow-sm transition-all flex items-center gap-2">
              ❤️ เมนูโปรด
            </Link>
            <Link href="/create" className="bg-[#00c853] hover:bg-green-600 text-white px-6 py-2.5 rounded-full font-bold shadow-sm transition-all flex items-center gap-2">
              + เพิ่มสูตร
            </Link>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input 
              type="text" 
              placeholder="ค้นหาเมนูอาหาร..." 
              className="w-full pl-12 p-4 rounded-2xl border-2 border-gray-200 font-medium text-gray-800 focus:border-[#00c853] outline-none shadow-sm transition" 
              onChange={(e) => setSearchTerm(e.target.value)} 
            />
          </div>
          <select 
            className="p-4 px-6 rounded-2xl border-2 border-gray-200 font-bold text-gray-800 bg-white focus:border-[#00c853] outline-none shadow-sm transition cursor-pointer min-w-[150px]" 
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="All">ทั้งหมด</option>
            <option value="Normal">ทั่วไป</option>
            <option value="Clean">คลีน</option>
            <option value="Keto">คีโต</option>
            <option value="Vegan">วีแกน</option>
          </select>
        </div>

        {/* Recipe Grid */}
        {loading ? (
          <div className="text-center py-20 font-bold text-xl text-gray-400 flex justify-center items-center gap-3">
            <span className="animate-spin text-3xl">⏳</span> กำลังโหลด...
          </div>
        ) : !currentUser ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 shadow-sm">
            <span className="block text-5xl mb-4">🔒</span>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">กรุณาเข้าสู่ระบบ</h2>
            <p className="text-gray-500">เพื่อดูและจัดการสูตรอาหารของคุณ</p>
          </div>
        ) : filteredRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRecipes.map((recipe) => (
              <Link href={`/recipe/${recipe.id}`} key={recipe.id} className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 block">
                <div className="h-56 relative overflow-hidden bg-gray-100">
                  <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-4 right-4 bg-gray-900/80 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm">
                    {recipe.dietary_type}
                  </span>
                </div>
                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1 group-hover:text-[#00c853] transition-colors">{recipe.title}</h2>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-6 h-10">{recipe.description}</p>
                  <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                    <span className="font-bold text-orange-500 text-sm flex items-center gap-1">
                      🔥 {recipe.calories} kcal
                    </span>
                    <span className="font-bold text-blue-500 text-sm flex items-center gap-1">
                      ⏱️ {recipe.prep_time + recipe.cook_time} นาที
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 shadow-sm">
            <span className="block text-5xl mb-4">📭</span>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">ไม่พบเมนูอาหาร</h2>
            <p className="text-gray-500">ลองปรับการค้นหา หรือเพิ่มสูตรใหม่ดูสิ!</p>
          </div>
        )}
      </div>
    </main>
  );
}