"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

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

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [myRecipes, setMyRecipes] = useState<Recipe[]>([]);
  const router = useRouter();

  const [profileData, setProfileData] = useState({
    bio: "ยังไม่มีคำอธิบายตัวเอง 🍳✨",
    handle: "@user",
    followers: 0,
    following: 0,
  });

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    let userEmail = "";

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setCurrentUser(parsedUser);
      userEmail = parsedUser.email;
      
      setProfileData(prev => ({
        ...prev,
        handle: `@${parsedUser.name ? parsedUser.name.toLowerCase().replace(/\s/g, '') : 'user'}`,
        bio: parsedUser.bio || prev.bio
      }));
    } else {
      router.push("/");
      return;
    }

    // ดึงข้อมูลเมนูอาหารของ User คนนี้
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/recipes?email=${userEmail}`)
      .then((res) => res.json())
      .then((data) => {
        setMyRecipes(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching my recipes:", error);
        toast.error("ดึงข้อมูลสูตรอาหารไม่สำเร็จ");
        setLoading(false);
      });
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <span className="animate-spin text-2xl mr-2">⏳</span> กำลังโหลดข้อมูล...
      </div>
    );
  }
  
  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition cursor-pointer">
          <span className="text-3xl">🍽️</span>
          <h1 className="text-2xl font-black text-slate-800 tracking-tighter">MY COOKBOOK</h1>
        </Link>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-full border border-gray-100">
            <Link href="/profile" className="flex items-center gap-2 hover:opacity-70 transition cursor-pointer">
              <div className="w-8 h-8 bg-[#00c853] rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {currentUser.name ? currentUser.name[0].toUpperCase() : "U"}
              </div>
              <span className="font-bold text-gray-800 hover:text-[#00c853] transition">{currentUser.name || currentUser.email}</span>
            </Link>
            <span className="text-gray-300">|</span>
            <button onClick={handleLogout} className="font-bold text-red-500 hover:text-red-600 text-sm">LOGOUT</button>
          </div>
          <div className="flex gap-3">
            <Link href="/favorites" className="border-2 border-pink-100 text-pink-500 px-5 py-2 rounded-full font-bold hover:bg-pink-50 transition flex items-center gap-2 text-sm shadow-sm">
              ❤️ เมนูโปรด
            </Link>
            <Link href="/create" className="bg-[#00c853] text-white px-5 py-2 rounded-full font-bold hover:bg-green-600 transition flex items-center gap-2 text-sm shadow-sm">
              + เพิ่มสูตร
            </Link>
          </div>
        </div>
      </header>

      <main className="pb-20">
        {/* Cover Photo */}
        <div className="w-full h-64 md:h-80 relative bg-gray-300">
          <img src="https://images.unsplash.com/photo-1495195134817-aeb325a55b65?q=80&w=2000&auto=format&fit=crop" alt="Cover" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/20"></div>
          
          <div className="absolute top-6 left-6 z-20">
            <Link href="/" className="bg-white/95 backdrop-blur-sm text-gray-800 px-5 py-2.5 rounded-full font-bold shadow-lg hover:bg-white hover:-translate-y-1 hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer border border-gray-100">
              <span className="text-xl">⬅️</span> กลับหน้าหลัก
            </Link>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
          <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 p-6 md:p-10 mb-8">
            <div className="flex flex-col md:flex-row gap-6 items-center md:items-end mb-8">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-lg overflow-hidden bg-[#00c853] flex items-center justify-center shrink-0">
                <span className="text-white text-7xl font-bold">{currentUser.name ? currentUser.name[0].toUpperCase() : "U"}</span>
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">{currentUser.name || currentUser.email}</h1>
                <p className="text-gray-500 font-medium mb-3">{profileData.handle}</p>
                <p className="text-gray-700 max-w-lg">{profileData.bio}</p>
              </div>

              <div className="shrink-0 w-full md:w-auto mt-4 md:mt-0">
                <Link href="/edit-profile" className="w-full md:w-auto px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer border border-gray-200 shadow-sm">
                  ✏️ แก้ไขโปรไฟล์
                </Link>
              </div>
            </div>

            {/* สถิติ */}
            <div className="flex justify-center md:justify-start gap-8 md:gap-12 border-t border-gray-100 pt-6">
              <div className="text-center">
                <span className="block text-2xl font-black text-gray-800">{myRecipes.length}</span>
                <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">สูตรอาหาร</span>
              </div>
              <div className="text-center">
                <span className="block text-2xl font-black text-gray-800">{profileData.followers}</span>
                <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">ผู้ติดตาม</span>
              </div>
              <div className="text-center">
                <span className="block text-2xl font-black text-gray-800">{profileData.following}</span>
                <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">กำลังติดตาม</span>
              </div>
            </div>
          </div>

          <div className="mb-6 px-2">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span>🍳</span> สูตรอาหารของฉัน
            </h2>
          </div>

          {/* ตะแกรงแสดงสูตรอาหาร (Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {myRecipes.length > 0 ? (
              myRecipes.map((recipe) => (
                <div key={recipe.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group relative flex flex-col">
                  <Link href={`/recipe/${recipe.id}`} className="block flex-1 cursor-pointer">
                    <div className="h-48 relative overflow-hidden bg-gray-100">
                      <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <span className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-gray-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1">
                        🔥 {recipe.calories} kcal
                      </span>
                    </div>
                  </Link>
                  
                  <div className="p-5 flex justify-between items-center border-t border-gray-50">
                    <Link href={`/recipe/${recipe.id}`} className="flex-1 cursor-pointer">
                      <h3 className="font-bold text-gray-800 text-lg line-clamp-1 group-hover:text-[#00c853] transition-colors pr-2">
                        {recipe.title}
                      </h3>
                    </Link>
                    
                    {/* 👇 แก้ไขตรงนี้: จาก /edit-recipe/ เป็น /edit/ ให้ตรงกับโฟลเดอร์ของคุณ */}
                    <Link href={`/edit/${recipe.id}`} className="w-8 h-8 rounded-full bg-orange-50 hover:bg-orange-100 flex items-center justify-center text-orange-500 transition-colors shrink-0 shadow-sm border border-orange-100" title="แก้ไขสูตรอาหาร">
                      ✏️
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-16 bg-white rounded-3xl border border-dashed border-gray-200">
                <span className="text-4xl block mb-3">🍳</span>
                <p className="text-gray-500 font-medium">คุณยังไม่มีสูตรอาหาร ลองสร้างสูตรแรกของคุณสิ!</p>
                <Link href="/create" className="inline-block mt-4 text-[#00c853] font-bold hover:underline">
                  + เพิ่มสูตรอาหารใหม่
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}