"use client";
import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { link } from "fs";
import Image from "next/image";

export default function Navbar() {
  const path = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false); //state controll mobile menu
  const [isSearchOpen, setIsSearchOPen] = useState(false); //state to controll the search visibility
  const [searchTerm, setSearchTerm] = useState(""); //state to store the search input value
  const [suggestions, setSuggestions] = useState([]); //state to store the search suggestion results
  const [isLoading, setIsLoading] = useState(false); //state to track loading status

  const navLinks = [
    {
      name: "Home",
      href: "/",
    },
    {
      name: "Movies",
      href: "/movies",
    },
    {
      name: "Tv Series",
      href: "/tv-series",
    },
  ];

  async function getSearch(query) {
    //لو المستخدم ما كتبش حاجة في البحث أو كتب مسافات بس، امسح كل الاقتراحات القديمة وماتكملش الكود
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      setIsLoading(true);

      const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
      //   من المشاكل الفراغات او الرموز الغريبهurl عشان تحمى ال
      const encodedQuery = encodeURIComponent(query.trim());
      const url = `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodedQuery}`;
      //تمنع التخزين المؤقت عشان كل مرة يجيب نتائج جديدة
      const res = await fetch(url, { cache: "no-store" });

      if (!res.ok) throw new Error("Failed to fetch data");

      const data = await res.json();

      // فلترة النتائج لعرض الأفلام والمسلسلات فقط
      const filteredResults =
        data.results
          ?.filter(
            (item) => item.media_type === "movie" || item.media_type === "tv"
          )
          .slice(0, 5) || [];

      setSuggestions(filteredResults);
      console.log(filteredResults);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSearchClick = () => {
    // لو البحث مفتوح وفيه suggestions، نقفل البحث ونفضي كل حاجة
    if (isSearchOpen && suggestions.length > 0) {
      setIsSearchOPen(false);
      setSearchTerm("");
      setSuggestions([]);
    }
    // وإلا لو فيه نص في حقل البحث، نفتّح البحث ونجلب الاقتراحات
    else if (searchTerm.trim()) {
      setIsSearchOPen(true);
      getSearch(searchTerm);
    }
  };

  return (
    <motion.header
      className="bg-transparent text-white w-full z-50 py-2 md:px-10 xl:px-36 absolute top-0 left-0"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Desktop design section */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        {/* Logo section */}
        <div className="flex items-center justify-between w-full  md:w-auto">
          <Link href="/" className="flex flex-col items-center">
            <span className="text-2xl md:text-xl lg:text-3xl font-bold text-yellow-400 sm:ml-4">
              Movies App
            </span>
            <span className="text-xs lg:text-base text-white sm:ml-4">
              Movies and TV series
            </span>
          </Link>

          {/*mobile menu toggle button */}
          <motion.button
            className="md:hidden text-white hover:text-white/80 mr-4 cursor-pointer"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            whileTap={{ scale: 0.9 }}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </motion.button>
        </div>
        {/*search bar */}
        <motion.div className=" relative w-full md:w-1/3 md:mx-8 hidden md:block ">
          <input
            type="text"
            placeholder="Quick Search"
            className="w-full px-4 py-1.5 lg:py-3 bg-white text-sm text-gray-500 focus:outline-none placeholder:text-gray-500 rounded-xl border-gray-500 focus:border-white pr-10 "
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            className=" absolute top-1/2 right-3 cursor transform -translate-y-1/2"
            onClick={handleSearchClick}
          >
            {isLoading ? (
              // show loading spinner during call Api
              <div className="w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
            ) : isSearchOpen && suggestions.length > 0 ? (
              <X className="w-5 h-5 text-gray-500 cursor-pointer" />
            ) : (
              <Search className="w-5 h-5 text-gray-500 cursor-pointer" />
            )}
          </button>

          {/*animate suggestions dropdown */}
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                className="abslute top-full mt-1 w-full rounded-lg border border-gray-500 shadow-lg bg-[#18181b] z-50 "
                initial={{opacity:0,y: -10 }}
                animate={{opacity:1, y: 0 }}
                exit={{opacity: 0,y:-10 }}
                transition={{duration :0.2}}
              >
              {/*render suggestions or not results found message  */}
               {suggestions.length >0 ? (
                suggestions.map((item)=>(
                  <Link href={'/'} key={item.id}>
                   <div className="flex items-center gap-2 p-2 hover:bg-[#252525] rounded-lg cursor-pointer">
                    <Image src={item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}`: '/default_poster.jpg'}
                    alt='' width={32} height={48} className='w-8 aspect-[2/3] object-cover rounded'/>
                    <div className="flex-1">
                   <h3 className="text-sm text-white line-clamp-2 h-10">{item.tile || item.name || 'Unnamed'}</h3>
                    <p>{(item.release_data || item.first_air_data)?.split('-')[0] || 'N/A'}</p>
                    </div>
                   </div>
                  </Link>
                ))
               ):
               // no result found message
               <div className="p-2 text-sm text-gray-400 text-center">No Results Found </div>
               }

              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/*navigate links */}
        <nav className="hidden md:flex md:items-center md:space-x-6">
          {navLinks.map((link) => (
            <Link
              href={link.href}
              key={link.name}
              className={`text-xs sm:text-base font-medium text-white relative ${
                path == link.href ? "text-white" : "hover:text-white/80"
              }`}
            >
              {link.name}

              {/*underline animation for active link */}
              {path === link.href && (
                <motion.span
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-yellow-400"
                  layoutId="underline"
                  transition={{ duration: 0.3 }}
                />
              )}
            </Link>
          ))}
        </nav>
      </div>

      {/*mobile menu */}
      <motion.div
        className={`md:hidden backdrop-blur-sm bg-[rgba(24,24,27,0.6)] z-50 absolute left-0 w-full px-4 py-4  ${
          isMenuOpen ? "block" : "hidden"
        }`}
        initial={{ y: -20, opacity: 0 }}
        animate={isMenuOpen ? { y: 0, opacity: 1 } : { y: -20, opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/*mobile search bar */}
        <motion.div className=" relative w-full mb-4  md:hidden ">
          <input
            type="text"
            placeholder="Quick Search"
            className="w-full px-4 py-1.5  bg-white text-sm text-gray-500 focus:outline-none placeholder:text-gray-500 rounded-xl border-gray-500 focus:border-white pr-10 "
             value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className=" absolute top-1/2 right-3 cursor transform -translate-y-1/2" onClick={handleSearchClick}>
           {isLoading ? (
              // show loading spinner during call Api
              <div className="w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
            ) : isSearchOpen && suggestions.length > 0 ? (
              <X className="w-5 h-5 text-gray-500 cursor-pointer" />
            ) : (
              <Search className="w-5 h-5 text-gray-500 cursor-pointer" />
            )}
          </button>
           {/*animate suggestions dropdown */}
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                className="abslute top-full mt-1 w-full rounded-lg border border-gray-500 shadow-lg bg-[#18181b] z-50 "
                initial={{opacity:0,y: -10 }}
                animate={{opacity:1, y: 0 }}
                exit={{opacity: 0,y:-10 }}
                transition={{duration :0.2}}
              >
              {/*render suggestions or not results found message  */}
               {suggestions.length >0 ? (
                suggestions.map((item)=>(
                  <Link href={'/'} key={item.id}>
                   <div className="flex items-center gap-2 p-2 hover:bg-[#252525] rounded-lg cursor-pointer">
                    <Image src={item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}`: '/default_poster.jpg'}
                    alt='' width={32} height={48} className='w-8 aspect-[2/3] object-cover rounded'/>
                    <div className="flex-1">
                   <h3 className="text-sm text-white line-clamp-2 h-10">{item.tile || item.name || 'Unnamed'}</h3>
                    <p>{(item.release_data || item.first_air_data)?.split('-')[0] || 'N/A'}</p>
                    </div>
                   </div>
                  </Link>
                ))
               ):
               // no result found message
               <div className="p-2 text-sm text-gray-400 text-center">No Results Found </div>
               }

              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/*mobile navigation links  */}
        <nav className="flex flex-col items-center gap-2">
          {navLinks.map((link) => (
            <Link
              href={link.href}
              key={link.name}
              className={`text-xs sm:text-base font-medium text-white relative ${
                path == link.href ? "text-white" : "hover:text-white/80"
              }`}
            >
              {link.name}

              {/*underline animation for active link */}
              {path === link.href && (
                <motion.span
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-yellow-400"
                  layoutId="underline"
                  transition={{ duration: 0.3 }}
                />
              )}
            </Link>
          ))}
        </nav>
      </motion.div>
    </motion.header>
  );
}
