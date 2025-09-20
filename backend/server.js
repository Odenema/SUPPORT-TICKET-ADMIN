const express = require('express')
const dotenv = require('dotenv').config()

const PORT = process.env.PORT || 5000
const app = express()

// Root route
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to Support Desk API' })
})

// Fetch all users
app.get('/api/users', (req, res) => {
  res.status(201).json({ message: 'All users fetched' })
})

// Signup a New user
app.post('/api/users', (req, res) => {
  res.status(201).json({ message: 'New User Created' })
})


app.listen(PORT, () => console.log(`Server started on port ${PORT}`))
