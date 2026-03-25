# Mayura Gardenia Backend API

A complete Node.js/Express backend for the Mayura Gardenia restaurant website with MongoDB integration.

## Features

✅ **Table Reservations** - Create, read, update, and delete reservations
✅ **Crave Requests** - Manage special chef requests
✅ **Data Validation** - Complete validation for all inputs
✅ **CORS Support** - Ready for frontend integration
✅ **Error Handling** - Comprehensive error handling
✅ **MongoDB Integration** - Persistent data storage

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   - Edit `.env` file:
   ```env
   MONGO_URI=mongodb://localhost:27017/mayura-gardenia
   PORT=5000
   NODE_ENV=development
   ```

3. **Start MongoDB**
   - **Local:** Run `mongod` in terminal
   - **MongoDB Atlas (Cloud):** Use connection string in `.env`

4. **Start the Server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

   You should see:
   ```
   🚀 Server running on http://localhost:5000
   ✅ MongoDB connected successfully
   ```

## API Endpoints

### Reservations

#### Create Reservation
- **POST** `/api/reservations`
- **Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 9876543210",
    "date": "2024-12-25",
    "guests": "3-4",
    "specialRequests": "Window seating preferred"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "message": "Reservation created successfully!",
    "reservationId": "507f1f77bcf86cd799439011"
  }
  ```

#### Get All Reservations
- **GET** `/api/reservations`
- **Response:** Returns array of all reservations

#### Get Single Reservation
- **GET** `/api/reservations/:id`

#### Update Reservation
- **PUT** `/api/reservations/:id`
- **Body:**
  ```json
  {
    "status": "confirmed"
  }
  ```

#### Delete Reservation
- **DELETE** `/api/reservations/:id`

---

### Crave Requests

#### Create Crave Request
- **POST** `/api/crave-requests`
- **Body:**
  ```json
  {
    "customerName": "John Doe",
    "phone": "+91 9876543210",
    "occasion": "Birthday",
    "craveMessage": "Special biryani recipe with family tradition"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "message": "Crave request sent! Our chefs will contact you soon. 🍽️",
    "craveRequestId": "507f1f77bcf86cd799439012"
  }
  ```

#### Get All Crave Requests
- **GET** `/api/crave-requests`

#### Get Single Crave Request
- **GET** `/api/crave-requests/:id`

#### Update Crave Request
- **PUT** `/api/crave-requests/:id`
- **Body:**
  ```json
  {
    "status": "approved",
    "chefNotes": "Chef approved - will prepare special dish"
  }
  ```

#### Delete Crave Request
- **DELETE** `/api/crave-requests/:id`

---

### Health Check
- **GET** `/api/health`
- Returns server status

## Data Validation

### Reservation Validation
- ✓ Name: Required, non-empty
- ✓ Email: Required, valid email format
- ✓ Phone: Required, minimum 10 digits
- ✓ Date: Required, must be future date
- ✓ Guests: Required, must select valid option
- ✓ Special Requests: Optional, text field

### Crave Request Validation
- ✓ Customer Name: Required, non-empty
- ✓ Phone: Required, minimum 10 digits
- ✓ Occasion: Required, non-empty
- ✓ Crave Message: Required, max 500 characters

## Frontend Integration

### Using the API from Frontend

Update your frontend HTML files to call these endpoints:

```javascript
// Example: Create Reservation
async function submitReservation(formData) {
  try {
    const response = await fetch('http://localhost:5000/api/reservations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });

    const result = await response.json();
    if (result.success) {
      alert(result.message);
    } else {
      alert('Error: ' + result.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}
```

## Database Collections

### Reservations Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  phone: String,
  date: Date,
  guests: String,
  specialRequests: String,
  status: String, // 'pending', 'confirmed', 'cancelled'
  createdAt: Date,
  updatedAt: Date
}
```

### Crave Requests Collection
```javascript
{
  _id: ObjectId,
  customerName: String,
  phone: String,
  occasion: String,
  craveMessage: String,
  status: String, // 'pending', 'approved', 'completed', 'cancelled'
  chefNotes: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Error Responses

All error responses follow this format:
```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Errors
- **400 Bad Request** - Validation failed (missing/invalid fields)
- **404 Not Found** - Resource not found
- **500 Internal Server Error** - Server error

## CORS Configuration

The backend is configured to accept requests from all origins. For production, update CORS settings:

```javascript
const corsOptions = {
  origin: 'https://yourdomain.com',
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
```

## Deployment

### Using Heroku
1. Create Heroku account
2. Install Heroku CLI
3. Run:
   ```bash
   heroku create your-app-name
   heroku config:set MONGO_URI=your_mongodb_url
   git push heroku main
   ```

### Using MongoDB Atlas
1. Create MongoDB Atlas cluster
2. Get connection string
3. Update `.env` MONGO_URI

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGO_URI in `.env`
- Verify MongoDB credentials

### CORS Error
- Check if frontend and backend URLs match
- Ensure CORS is enabled in backend

### Port Already in Use
- Change PORT in `.env`
- Or kill process using port 5000: `lsof -ti:5000 | xargs kill -9`

## Project Structure

```
backend/
├── server.js          # Main server file
├── package.json       # Dependencies
├── .env              # Environment variables
├── api-client.js     # Frontend API client (optional)
└── README.md         # This file
```

## Support

For issues or questions:
1. Check error logs in server console
2. Verify all fields are being sent correctly
3. Ensure MongoDB is connected
4. Check frontend network tab for API responses

## Future Enhancements

- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Payment integration
- [ ] Calendar availability
- [ ] SMS notifications
- [ ] Analytics dashboard

---

Made with ❤️ for Mayura Gardenia Restaurant
