import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Store from './pages/Store'
import MyLibrary from './pages/MyLibrary'
import AdminDashboard from './pages/AdminDashboard'
import Login from './pages/Login'
import UserNotRegisteredError from './components/UserNotRegisteredError'
import { createPageUrl } from './utils'

function App() {
  return (
    <Routes>
      <Route path={createPageUrl('Home')} element={<Layout currentPageName="Home"><Home /></Layout>} />
      <Route path={createPageUrl('Store')} element={<Layout currentPageName="Store"><Store /></Layout>} />
      <Route path={createPageUrl('MyLibrary')} element={<Layout currentPageName="My Library"><MyLibrary /></Layout>} />
      <Route path={createPageUrl('AdminDashboard')} element={<Layout currentPageName="AdminDashboard"><AdminDashboard /></Layout>} />
      <Route path="/login" element={<Login />} />
      <Route path="/error/not-registered" element={<UserNotRegisteredError />} />
      <Route path="*" element={<Layout currentPageName="Home"><Home /></Layout>} />
    </Routes>
  )
}

export default App

