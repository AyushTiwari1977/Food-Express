import React from 'react'
import HomeNavbar from '../pages/HomeNavbar'
import Footer from '../pages/Footer'
import SupportFAQ from '../pages/SupportFAQ'

const PublicLayout = ({children}) => {
  return (
    <div>
      <HomeNavbar/>
       <main>
        {children}
        
      </main>
      
    </div>
  )
}

export default PublicLayout
