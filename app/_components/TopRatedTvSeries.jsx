import React from "react";
import Card from "./Card";

export default async function TopRatedTvSeries() {
  //fetch the Top Rated Tv Series of the week from TMDB
  async function fetchTopRatedTvSeries() {
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
    const res = await fetch(
      `https://api.themoviedb.org/3/tv/top_rated?api_key=${apiKey}`
    );
    //if request fails return an empty list
    if (!res.ok) return [];
    //convert the response to json and display only 5 movies starting from index 3
    const data = await res.json();
    console.log("data", data);
    const series = data.results ? data.results.slice(0, 5) : [];
    //return the series list
    return series;
  }

  const series = await fetchTopRatedTvSeries();
  console.log("series", series);

  return (
    <section className="py-8 px-4 sm:px-8 md:px-20 bg-black text-white">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
            Top Rated Tv Series
        </h2>
        <div className="flex overflow-x-auto gap-10 pb-4">
            {series.length >0 ? (series.map((item)=> <Card key={item.id} media={item}/>)):(
                <p className="text-gray-400">No Top Rated Tv Series Found </p>
            )}
        </div>
    </section>
  )
}