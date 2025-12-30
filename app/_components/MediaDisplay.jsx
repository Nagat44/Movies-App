import React from 'react'
import Card from './Card'

export default function MediaDisplay({items}) {
  return (
   <div className="bg-black text-white min-h-screen w-full flex justify-center">
  <section className="py-6 px-4 max-w-[1400px] w-full ">
    {items.length > 0 ? (
      <div className="flex justify-center">
        <div
          className="inline-grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3 md:gap-3"
        >
          {items.slice(0, 15).map((item) => (
            <Card key={item.id} media={item} />
          ))}
        </div>
      </div>
    ) : (
      <p className="text-gray-400 text-center">No items found</p>
    )}
  </section>
</div>

  )
}

