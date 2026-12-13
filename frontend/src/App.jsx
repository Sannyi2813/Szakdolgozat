import { useState } from "react"
import { Routes, Route, Navigate } from "react-router-dom"

import GuestNavbar from "./GuestNavbar"
import UserNavbar from "./UserNavbar"
import AdminNavbar from "./AdminNavbar"

import Home from "./Home"
import Login from "./Login"
import Register from "./Register"
import UserProfile from "./UserProfile"
import Admin from "./Admin"
import Recipes from "./Recipes"
import Users from "./Users"

export default function App() {
    const [user, setUser] = useState(getUser())

    //bejelentkezett felhasználó a localStorage-ból
    function getUser() {
        const saved = localStorage.getItem("user")
        return saved ? JSON.parse(saved) : null
    }

    function setUserLogin(data) {
        setUser(data)
    }

    function logout() {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        setUser(null)
    }

    const isAdmin = user?.role === 1

    return (
        <>
            {!user && <GuestNavbar />}
            {user && !isAdmin && <UserNavbar logout={logout} />}
            {isAdmin && <AdminNavbar logout={logout} />}

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<div className="container mt-4"><Login setUserLogin={setUserLogin} /></div>} />
                <Route path="/register" element={<div className="container mt-4"><Register /></div>} />

                <Route path="/profile" element={user ? <UserProfile getUser={getUser} /> : <Navigate to="/login" />} />

                <Route path="/adminHome" element={isAdmin ? <div className="container mt-4"><Admin /></div> : <Navigate to="/login" />} />
                <Route path="/recipes" element={isAdmin ? <Recipes /> : <Navigate to="/login" />} />
                <Route path="/users" element={isAdmin ? <Users /> : <Navigate to="/login" />} />

                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </>
    )
}
