import React from 'react'
import {Navigate, Outlet, useLocation} from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Spinner } from '../ui/Spinner'


const ProtectedRoute = ({children}) => {
    const {isAuthenticated, isLoading} = useApp()
    const location = useLocation();

    if(isLoading){
        return (
            <div className='min-h-screen bg-sl-50 flex flex-col items-center justify-center gap-3'>
                <Spinner  size='lg' className="text-orange-600"/>
                <p class='text-sm text-slate-500 font-medium' >Loading Drive... </p>
            </div>
        )
    }

    if(!isAuthenticated){
        return <Navigate to="/login" state={{from: location }} replace/>
    }

  return children ? <>{children}</> : <Outlet />
}

export default ProtectedRoute
