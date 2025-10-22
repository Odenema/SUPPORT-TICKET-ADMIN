const express = require('express');
const dotenv = require('dotenv').config();
const colors = require('colors');
const path = require('path');
const { errorHandler } = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');
const PORT = process.env.PORT || 5000;

connectDB();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ====== ROUTES ======
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/admin', require('./routes/adminRoutes')); // ✅ Added Admin Route

// ====== FRONTEND SERVING ======
if (process.env.NODE_ENV === 'production') {
  const __dirnamePath = path.resolve();
  app.use(express.static(path.join(__dirnamePath, '/frontend/build')));

  // ✅ Catch-all route for React
  app.get('*', (req, res) =>
    res.sendFile(path.join(__dirnamePath, '/frontend/build/index.html'))
  );
} else {
  app.get('/', (req, res) => res.send('API is running...'));
}

// ====== ERROR HANDLER ======
app.use(errorHandler);

app.listen(PORT, () => console.log(`✅ Server started on port ${PORT}`));
