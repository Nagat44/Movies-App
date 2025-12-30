import { Divide } from "lucide-react";
import HeroSlider from "./_components/HeroSlider";
// import Image from "next/image";
import TrendingMovies from "./_components/TrendingMovies";
import TopRatedMovies from "./_components/TopRatedMovies";
import TrendingTvSeries from "./_components/TrendingTvSeries";
import TopRatedTvSeries from "./_components/TopRatedTvSeries";
export default function Home() {
  return (
   <div className="bg-black min-h-screen text-white">
    <HeroSlider/>
    <TrendingMovies/>
    <TopRatedMovies/>
    <TrendingTvSeries/>
    <TopRatedTvSeries/>
    
   </div>
  );
}
