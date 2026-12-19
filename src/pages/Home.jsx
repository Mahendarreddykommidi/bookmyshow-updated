import React from 'react'
import Movies from '../components/Movies'
import Hero from '../components/Hero'

const Home = () => {
  return (
    <div className="bg-[#090A0F] pb-10">
      <Hero/>
       
        <Movies/>

    </div>
  )
}

export default Home