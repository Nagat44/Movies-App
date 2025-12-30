"use client";
import Link from "next/link";

import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import useSWR from "swr";
import { Video } from "lucide-react";
import TrailerModal from "../_components/TrailerModal";

// fetch data from the url and return it as json and throw error if the regquest fails

//fetcher 
// لو الطلب فشل Error أو ترمي  res.json() وترجع fetch دي دالة بسيطة بتبعت الـ 
const fetcher = (url) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("failed to fetch trailer");
    return res.json();
  });

export default function HeroSection({ movies }) {
  // console.log("movies", movies);

  const [currentSlide, setCurrentSlide] = useState(0); //state to track the current slide index
  const [swiperInstance, setSwiperInstance] = useState(null); // store swiper instance for controlling slide navigaion
  const [isModalOpen, setIsModalOpen] = useState(false); //state to show or hide the trailer Modal
  const [selectedMedia, setSelectedMedia] = useState(null); //store the selected media to display its trailer

  const getMediaTitle = (media) => {
    return media.media_type === "movie"
      ? media.title || "Untitled"
      : media.name || "Untitled";
  };

  const getGenres = (media) => {
    if (media.media_type === "movie" && media.genres?.length > 0) {
      return media.genres.map((g) => g.name).join(", ");
    }
    return "";
  };

  const formatDuration = (media) => {
    if (media.media_type === "movie" && media.runtime) {
      const h = Math.floor(media.runtime / 60);
      const m = media.runtime % 60;
      return `${h}h ${m}m`;
    }
    return "";
  };

  const handleButtonClick = (index) => {
    if (swiperInstance) {
      swiperInstance.slideToLoop(index);
      setCurrentSlide(index);
    }
  };

  // fetch trailer videos for the selected media using SWR
  const { data: trailerData, error } = useSWR(
    selectedMedia
      ? `https://api.themoviedb.org/3/${selectedMedia.media_type}/${selectedMedia.id}
    /videos?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}&language=en-US`
      : null,
    fetcher
  );

  // find the first youtube trailer from the fetched videos
  const trailer = trailerData?.results?.find(
    (Video) => Video.site === "YouTube" && Video.type === "Trailer"
  );

  //build the youtube embed URL for the trailer if it founds
const trailerUrl = trailer
  ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1`
  : null;


  //open the trailer model and set the selected media
  const openModal = (media) => {
    setSelectedMedia(media);
    setIsModalOpen(true);
  };

  //close the trailer model and clear the selected media
  const closeModel = () => {
    setIsModalOpen(false);
    setSelectedMedia(null);
  };

  return (
    <section className="relative min-h-[360px] sm:min-h-[480px] md:min-h-[720px] w-full">
      <Swiper
        modules={[Autoplay, EffectFade]}
        pagination={{ clickable: true }}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        effect="fade"
        loop={movies?.length > 1}
        onSlideChange={(swiper) => setCurrentSlide(swiper.realIndex)}
        onSwiper={(swiper) => setSwiperInstance(swiper)}
        className="w-full h-full"
      >
        {movies?.map((media) => (
          <SwiperSlide key={media.id}>
            <div className="relative h-[360px] sm:h-[480px] md:h-[720px] w-full ">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url(https://image.tmdb.org/t/p/w1280${
                    media.backdrop_path || "/placeholder.jpg"
                  })`,
                }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/80"></div>
              <div className="absolute inset-0  flex items-center sm:items-end p-4 sm:p-8 md:p-20 text-white max-w-xs sm:max-w-md md:max-w-2xl ">
                <div>
                  <Link
                    href={`/details?id=${media.id}&media_type=${media.media_type}`}
                  >
                    <h1 className="text-xl sm:text-2xl md:text-5xl font-bold leading-tight sm:leading-snug">
                      {getMediaTitle(media)}
                    </h1>
                  </Link>
                  <p className="text-sm sm:text-sm md:text-lg mt-0.5 sm:mt-2 text-yellow-400 font-semibold sm:leading-5">
                    {getGenres(media)}
                  </p>
                  <p className="text-sm sm:text-sm md:text-lg mt-5 line-clamp-5 hidden sm:block sm:leading-5 ">
                    {media.overview || "No Description Available"}
                  </p>
                  <p className="text-sm sm:text-sm md:text-lg mt-5 sm:leading-5">
                    <span className="mr-4">
                      ⭐{media.vote_average.toFixed(1)}
                    </span>
                    {media.media_type === "movie" && (
                      <>
                        <span className="mr-4">|</span>
                        <span>{formatDuration(media)}</span>
                      </>
                    )}
                  </p>
                  <button
                    onClick={() => openModal(media)}
                    disabled={!media.id}
                    className={`mt-5 sm:mt-8 inline-block bg-yellow-400 text-black px-4 py-2 sm:px-4 sm:py-2 md:px-6 md-py-3 rounded-lg font-semibold hover:bg-yellow-500 transition text-sm sm:text-base md:text-base ${
                      !media.id
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    Watch Trailer
                  </button>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/*the navigation button */}
      {movies.length > 1 && (
        <div className=" absolute right-4 sm:right-8 md:right-12 top-1/2 -transition-y-1/2 flex flex-col gap-2 z-1">
          {movies.map((_, index) => (
            <button
              key={index}
              className={`w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5 rounded-full border-2 transition-colors ${
                currentSlide === index
                  ? "bg-yellow-400 border-yellow-400"
                  : "bg-transparent  border-white"
              }`}
              onClick={() => handleButtonClick(index)}
              aria-label={`slide ${index + 1}`}
            ></button>
          ))}
        </div>
      )}

      <TrailerModal
        isOpen={isModalOpen}
        onClose={closeModel}
        trailerUrl={trailerUrl}
        // دي بتحدد عنوان المودال اللي هيظهر فوق الفيديو 👇
         title={selectedMedia ?getMediaTitle(selectedMedia): 'Trailer'}
      />
    </section>
  );
}
