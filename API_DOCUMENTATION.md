# API Documentation - Mayura Gardenia Backend

## Base URL
```
http://localhost:5000/api
```

## Table of Contents
1. [Reservations](#reservations)
2. [Crave Requests](#crave-requests)
3. [Response Format](#response-format)
4. [Error Codes](#error-codes)
5. [Examples](#examples)

---

## Reservations

### 1. Create Reservation
Create a new table reservation.

**Endpoint:** `POST /reservations`

**Request Body:**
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

**Required Fields:**
- `name` (string): Customer full name
- `email` (string): Valid email address
- `phone` (string): Phone number (min 10 digits)
- `date` (string): Reservation date (YYYY-MM-DD, must be future date)
- `guests` (string): Number of guests (format: "1-2", "3-4", "5-6", "7+")

**Optional Fields:**
- `specialRequests` (string): Special requests or occasion details

**Response (Success):**
```json
{
  "success": true,
  "message": "Reservation created successfully! We will contact you shortly.",
  "reservationId": "507f1f77bcf86cd799439011"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Valid email is required, Date cannot be in the past"
}
```

**Status Code:** 201

---

### 2. Get All Reservations
Retrieve all reservations (Admin only).

**Endpoint:** `GET /reservations`

**Query Parameters:** None

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 9876543210",
      "date": "2024-12-25T18:30:00.000Z",
      "guests": "3-4",
      "specialRequests": "Window seating preferred",
      "status": "pending",
      "createdAt": "2024-03-16T10:00:00.000Z",
      "updatedAt": "2024-03-16T10:00:00.000Z"
    }
  ]
}
```

**Status Code:** 200

---

### 3. Get Single Reservation
Retrieve details of a specific reservation.

**Endpoint:** `GET /reservations/:id`

**URL Parameters:**
- `id` (string): MongoDB ObjectId of the reservation

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 9876543210",
    "date": "2024-12-25T18:30:00.000Z",
    "guests": "3-4",
    "specialRequests": "Window seating preferred",
    "status": "pending",
    "createdAt": "2024-03-16T10:00:00.000Z",
    "updatedAt": "2024-03-16T10:00:00.000Z"
  }
}
```

**Status Codes:**
- `200`: Success
- `404`: Not found

---

### 4. Update Reservation
Update reservation status.

**Endpoint:** `PUT /reservations/:id`

**URL Parameters:**
- `id` (string): MongoDB ObjectId

**Request Body:**
```json
{
  "status": "confirmed"
}
```

**Allowed Statuses:**
- `pending` (default)
- `confirmed`
- `cancelled`

**Response:**
```json
{
  "success": true,
  "message": "Reservation updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "status": "confirmed",
    "updatedAt": "2024-03-16T11:00:00.000Z"
  }
}
```

**Status Codes:**
- `200`: Success
- `400`: Invalid status
- `404`: Not found

---

### 5. Delete Reservation
Delete a reservation.

**Endpoint:** `DELETE /reservations/:id`

**URL Parameters:**
- `id` (string): MongoDB ObjectId

**Response:**
```json
{
  "success": true,
  "message": "Reservation deleted successfully"
}
```

**Status Codes:**
- `200`: Success
- `404`: Not found

---

## Crave Requests

### 1. Create Crave Request
Submit a special chef request.

**Endpoint:** `POST /crave-requests`

**Request Body:**
```json
{
  "customerName": "Jane Smith",
  "phone": "+91 9123456789",
  "occasion": "Birthday",
  "craveMessage": "Special biryani recipe with family tradition spices"
}
```

**Required Fields:**
- `customerName` (string): Customer full name
- `phone` (string): Phone number (min 10 digits)
- `occasion` (string): Occasion type
- `craveMessage` (string): Detailed request (max 500 characters)

**Optional Fields:** None

**Response (Success):**
```json
{
  "success": true,
  "message": "Crave request sent! Our chefs will contact you soon. 🍽️",
  "craveRequestId": "507f1f77bcf86cd799439012"
}
```

**Status Code:** 201

---

### 2. Get All Crave Requests
Retrieve all crave requests (Admin only).

**Endpoint:** `GET /crave-requests`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "customerName": "Jane Smith",
      "phone": "+91 9123456789",
      "occasion": "Birthday",
      "craveMessage": "Special biryani recipe with family tradition spices",
      "status": "pending",
      "chefNotes": "",
      "createdAt": "2024-03-16T10:15:00.000Z",
      "updatedAt": "2024-03-16T10:15:00.000Z"
    }
  ]
}
```

**Status Code:** 200

---

### 3. Get Single Crave Request
Retrieve details of a specific crave request.

**Endpoint:** `GET /crave-requests/:id`

**URL Parameters:**
- `id` (string): MongoDB ObjectId

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "customerName": "Jane Smith",
    "phone": "+91 9123456789",
    "occasion": "Birthday",
    "craveMessage": "Special biryani recipe",
    "status": "pending",
    "chefNotes": "",
    "createdAt": "2024-03-16T10:15:00.000Z",
    "updatedAt": "2024-03-16T10:15:00.000Z"
  }
}
```

**Status Codes:**
- `200`: Success
- `404`: Not found

---

### 4. Update Crave Request
Update crave request status and add chef notes.

**Endpoint:** `PUT /crave-requests/:id`

**Request Body:**
```json
{
  "status": "approved",
  "chefNotes": "Chef accepted the request. Preparing special biryani."
}
```

**Allowed Statuses:**
- `pending` (default)
- `approved`
- `completed`
- `cancelled`

**Optional Fields:**
- `chefNotes` (string): Notes from chef

**Response:**
```json
{
  "success": true,
  "message": "Crave request updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "status": "approved",
    "chefNotes": "Chef accepted the request.",
    "updatedAt": "2024-03-16T11:00:00.000Z"
  }
}
```

**Status Codes:**
- `200`: Success
- `400`: Invalid status
- `404`: Not found

---

### 5. Delete Crave Request
Delete a crave request.

**Endpoint:** `DELETE /crave-requests/:id`

**Response:**
```json
{
  "success": true,
  "message": "Crave request deleted successfully"
}
```

**Status Codes:**
- `200`: Success
- `404`: Not found

---

## Health Check

### Server Status
Check if server is running.

**Endpoint:** `GET /health`

**Response:**
```json
{
  "success": true,
  "message": "Server is running"
}
```

**Status Code:** 200

---

## Response Format

### Success Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "count": 0
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Error description"
}
```

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| 201 | Created | Resource created successfully |
| 200 | OK | Request successful |
| 400 | Bad Request | Validation failed or invalid input |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

### Common Error Messages

#### Reservation Errors
- "Name is required"
- "Valid email is required"
- "Valid phone number is required"
- "Date is required"
- "Date cannot be in the past"
- "Number of guests is required"

#### Crave Request Errors
- "Customer name is required"
- "Valid phone number is required"
- "Occasion is required"
- "Crave message is required"
- "Crave message cannot exceed 500 characters"

---

## Examples

### cURL Examples

**Create Reservation:**
```bash
curl -X POST http://localhost:5000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "date": "2024-12-25",
    "guests": "3-4",
    "specialRequests": "Window seating"
  }'
```

**Get All Reservations:**
```bash
curl http://localhost:5000/api/reservations
```

**Update Reservation Status:**
```bash
curl -X PUT http://localhost:5000/api/reservations/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{"status": "confirmed"}'
```

**Create Crave Request:**
```bash
curl -X POST http://localhost:5000/api/crave-requests \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Jane Smith",
    "phone": "9123456789",
    "occasion": "Birthday",
    "craveMessage": "Special biryani with extra spices"
  }'
```

---

### JavaScript/Fetch Examples

**Create Reservation:**
```javascript
const response = await fetch('http://localhost:5000/api/reservations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    phone: '9876543210',
    date: '2024-12-25',
    guests: '3-4',
    specialRequests: 'Window seating'
  })
});

const data = await response.json();
console.log(data);
```

**Get All Reservations:**
```javascript
const response = await fetch('http://localhost:5000/api/reservations');
const data = await response.json();
console.log(data.data);
```

**Update Status:**
```javascript
const resId = '507f1f77bcf86cd799439011';
const response = await fetch(`http://localhost:5000/api/reservations/${resId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status: 'confirmed' })
});

const data = await response.json();
console.log(data);
```

---

## Rate Limiting (Recommended for Production)

Consider implementing rate limiting:
- 100 requests per minute for public endpoints
- 1000 requests per minute for admin endpoints

---

## CORS Headers

The API includes the following CORS headers:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

For production, restrict the origin:
```
Access-Control-Allow-Origin: https://yourdomain.com
```

---

## Authentication (Future Enhancement)

Protected endpoints should include bearer token:
```bash
Authorization: Bearer <token>
```

---

## Version History

- **v1.0.0** (2024-03-16) - Initial release
  - Reservations CRUD
  - Crave Requests CRUD
  - Validation and error handling
  - Admin dashboard

---

## Support

For API support or issues:
1. Check error messages for details
2. Verify all required fields are provided
3. Check server logs for debugging
4. Contact: support@mayuragardenia.com

---

Made with ❤️ for Mayura Gardenia Restaurant
