// "use client";
import React from "react";
import HeroSection from "./HeroSection";


export default async function HeroSlider() {
  async function fetchTrendingMovies() {
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
    const res = await fetch(
     `https://api.themoviedb.org/3/trending/movie/week?api_key=${apiKey}`


    );
    //if request fails return an empty list
    if (!res.ok) return [];
    const data = await res.json();
    // console.log('data', data);
    
    const movies = data.results ? data.results.slice(0, 3) : [];

    //fetch extra details for each movie
    const detailsMovies = await Promise.all(
      movies.map(async (movie) => {
        if (movie.media_type === "movie") {
          const detailRes = await fetch(
            `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${apiKey}`
          );

          // if details are fetched successfully add them to the movie
          if(detailRes.ok){
            const detailData = await detailRes.json()
            // console.log('detailData',detailData);
            
            // console.log("✅ movies from HeroSlider:", movies);

            return{
                ...movie,
                genres : detailData.genres,
                runtime : detailData.runtime
            }
          } 
        }

        //if there is no extra data fetched return the movie as is
        return movie 
      })
    );
    // return the final list of  movies with extra details
    return detailsMovies 
  }

  const movies = await fetchTrendingMovies()
  

   return <HeroSection movies={movies} />;
}
