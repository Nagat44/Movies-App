import React from "react";
import Card from "./Card";

export default async function TopRatedMovies() {
  //fetch the TopRatedMovies of the week from TMDB
  async function fetchTopRatedMovies() {
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}`
    );
    //if request fails return an empty list
    if (!res.ok) return [];
    //convert the response to json and display only 5 movies 
    const data = await res.json();
    console.log("data", data);
    const movies = data.results ? data.results.slice(0, 5) : [];
    //return the movies list
    return movies;
  }

  const movies = await fetchTopRatedMovies();
  console.log("movies", movies);

  return (
    <section className="py-8 px-4 sm:px-8 md:px-20 bg-black text-white">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
            Top Rated Movies
        </h2>
        <div className="flex overflow-x-auto gap-10 pb-4">
            {movies.length >0 ? (movies.map((movies)=> <Card key={movies.id} media={movies}/>)):(
                <p className="text-gray-400">No Top Rated Movies Found </p>
            )}
        </div>
    </section>
  )
}
