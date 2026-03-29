import React,{useState, useEffect} from 'react'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'
import '../styles/admin.css'

const AdminLayout = ({children}) => {

  const [sidebarOpen,setSidebarOpen]=useState(true);

  useEffect(()=>{
    const handleResize = () =>{
      if(window.innerWidth<768){
        setSidebarOpen(false);//mobile view
      }
      else{
        setSidebarOpen(true);//desktop view
      }
    }

    handleResize();//initial check

    window.addEventListener("resize",handleResize);
    return ()=> window.removeEventListener("resize",handleResize);
  },[])

  
  // togglesidebar

  const toggleSidebar =() => setSidebarOpen(prev=>!prev);

  return (
    <div className='d-flex'>
      {sidebarOpen && <AdminSidebar/>}
      

      <div id='page-content-wrapper' className={`w-100 ${sidebarOpen ? 'with-sidebar' : 'fullwidth'}`}>
        <AdminHeader toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen}/>
        <div className='container-fluid mt-4'>
            {children}
        </div>
      </div>
    </div>
  )
}

export default AdminLayout
