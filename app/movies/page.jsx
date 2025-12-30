"use client";

import { Suspense, useState } from "react";

import useSWR from "swr";
import MediaDisplay from "../_components/MediaDisplay";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import Pagination from "../_components/Pagination";
import FilterSection from "../_components/FilterSection";

//create helper function to fetch JSON data from URL (used with SWR to automattically fetch and cache data)
const fetcher = (url) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch data");
    return res.json();
  });

// -filter section - step 1: define fixed year ranges for filtering by release date
const yearRanges = {
  2025: { gte: "2025-01-01", lte: "2025-12-31" },
  2024: { gte: "2024-01-01", lte: "2024-12-31" },

  "2020-now": { gte: "2020-01-01" },

  "2010-2019": { gte: "2010-01-01", lte: "2019-12-31" },
  "2000-2009": { gte: "2000-01-01", lte: "2009-12-31" },
  "1990-1999": { gte: "1990-01-01", lte: "1999-12-31" },
};

function MoviesContent() {
  const router = useRouter(); //to change the page url when the pagination happens
  const pathname = usePathname(); //to get the current page path ----> movies ترجع صفحه movies  مثلا لو انا ف صفحه
  const searchParams = useSearchParams(); //to read the current url query(like: ? page =2)
  const [page, setPage] = useState(1); //store the current page number

  //get the current page number from the url and update the page state (default to 1 if missing or invalid ) ---> URL لتحديث رقم الصفحة عند تغيير ال
  useEffect(() => {
    const pageParams = parseInt(searchParams.get("page") || "1", 10);
    setPage(isNaN(pageParams) || pageParams < 1 ? 1 : pageParams);
  }, [searchParams]);

  // -filter section - step 2: extract filter values from the URL (default to 'all')
  const genre = searchParams.get("genre") || "all";
  const year = searchParams.get("year") || "all";
  const rating = searchParams.get("rating") || "all";
  const language = searchParams.get("language") || "all";
  const sortBy = searchParams.get("sortBy") || "popularity.desc";
  const query = searchParams.get("query") || "";

  // -filter section - step 3 : convert the selected year to a date range object for filtering
  const yearRange = yearRanges[year] || {};

  // -filter section - step 4: modify the Api URL to support both discover and search modes based on query presence
  const baseUrl = query
    ? `https://api.themoviedb.org/3/search/movie?api_key=${
        process.env.NEXT_PUBLIC_TMDB_API_KEY
      }&query=${encodeURIComponent(query)}`
    : `https://api.themoviedb.org/3/discover/movie?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}`;

  // -filter section - step 5: apply filter parameters to API URL in discover mode
  //بسهوله parameters لكائن تقدر تضيفي عليه  Step 4 اللى عملتيه في URL ده بيحوّل الـ
  const apiUrl = new URL(baseUrl);
  apiUrl.searchParams.set("page", page);
  if (!query) {
    if (genre !== "all") apiUrl.searchParams.set("with_genres", genre);
    if (language !== "all")
      apiUrl.searchParams.set("with_original_language", language);
    if (rating !== "all") apiUrl.searchParams.set("vote_average.gte", rating);
    if (sortBy) apiUrl.searchParams.set("sort_by", sortBy);
    if (yearRange.gte)
      apiUrl.searchParams.set("primary_release_date.gte", yearRange.gte);
    if (yearRange.lte)
      apiUrl.searchParams.set("primary_release_date.lte", yearRange.lte);
  }

  //define the TMDB API URL to get a list of popular movies - include the page at the api url
  // const apiUrl = `https://api.themoviedb.org/3/discover/movie?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&page=${page}&sort_by=popularity.desc`;

  //use SWR to fetch and cache the movies data
  const { data: movieData } = useSWR(apiUrl.toString(), fetcher);

  // -filter section - step 6: fetch genres and languages for filter dropdown
  const { data: languageData } = useSWR(
    `https://api.themoviedb.org/3/configuration/languages?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}`,
    fetcher
  );
  const { data: genresData } = useSWR(
    `https://api.themoviedb.org/3/genre/movie/list?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US`,
    fetcher
  );

  // -filter section - step 7:add a helper function to manually filter movies in search mode (because TMDB search endpoint doesn't support filter params )
  function filterMovies(movies, { genre, yearRange, rating, language }) {
    return movies.filter((movie) => {
      const date = new Date(movie.release_date || "");
      return (
      (genre === "all" || movie.genre_ids.includes(Number(genre))) &&
(language === "all" || movie.original_language === language) &&
(rating === "all" || movie.vote_average >= Number(rating)) &&
(!yearRange.gte || date >= new Date(yearRange.gte)) &&
(!yearRange.lte || date <= new Date(yearRange.lte))
)
    });
  }

  // -filter section - step 8: apply manual filtering in search mode using useMemo to optimize performance 
  const filteredMovies = useMemo(()=>{
    if (!movieData?.results) return []
    return query
    ? filterMovies(movieData.results,{genre,yearRange ,rating,language})
    : movieData.results
  },[movieData,query,genre,yearRange,rating,language])

   //get total number of pages from the API response , and fallback to 1 if not available
  const totalPage = movieData?.total_pages || 1;
  // const movies = movieData.results || []; //API التي تحتوي على قائمة الأفلام التي تم إرجاعها من الـ


  // -filter section - step 9: extract genres and languages for filterSection component , default to empty array if undefined 
  const genres = genresData?.genres || []
  const languages = languageData || []


  //update the url with the new page number when navigation to a different page
  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  // -filter section - step 10: update the loading state to include genres and languages data
  //if data is still loading show a loading message
  if (!movieData || !genresData || !languageData) {
    return <div>Loading....</div>;
  }

 
 return (
  <div className="container mx-auto px-4">
    {/* -filter section - step 11: add filterSection component to render filter UI with genres and languages  */}
    <FilterSection genres={genres} languages={languages} placeholder='Search Movies'/>

    {/* use filteredMovies instead of movies in mediaDisplay component  */}
    {/* pass movies data results to mediaDisplay component */}
    <MediaDisplay items={filteredMovies} />

    {/* show the pagination only if there are enough results - update pagination to reflect filteredMovies length */}
    {filteredMovies.length >= 15 && totalPage > 1 && (
      <Pagination
        currentPage={page}
        totalPage={totalPage}
        onPageChange={handlePageChange}
      />
    )}
  </div>
);

}
export default function DetailsPage() {
  return (
    <Suspense fallback={<div className="text-white text-center mt-10">Loading...</div>}>
      <MoviesContent/>
    </Suspense>
  );
}