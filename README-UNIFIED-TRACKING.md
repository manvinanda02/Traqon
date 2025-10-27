# Unified Tracking System

This system provides a unified way to track GPS, SIM, and Fastag data for vehicles and users in the Traqon system.

## Features

- **Unified Log Storage**: All tracking data (GPS, SIM, Fastag) is stored in a single collection for easier querying
- **Real-time Log Generation**: Automatically generates random logs for testing or can be triggered manually
- **Filtering**: Filter logs by type (GPS, SIM, Fastag)
- **User-specific Views**: View logs for specific users, vehicles, or task allocations

## Setup Instructions

### Backend Setup

1. The system uses MongoDB for data storage. Make sure your MongoDB connection is configured in `.env`

2. Install any new dependencies:
   ```
   cd backend
   npm install
   ```

3. The backend server has been updated to include the new unified tracking routes

### Frontend Setup

1. Install any new dependencies:
   ```
   cd frontend
   npm install
   ```

2. The frontend components have been added to display unified tracking logs

## Usage

### Generating Test Logs

There are two ways to generate test logs:

1. **Manual Generation**: Click the "Generate Test Logs" button in the Admin Unified Tracking dashboard

2. **Automated Generation**: Run the log generator script:
   ```
   cd backend
   node scripts/logGenerator.js
   ```

   To run the generator continuously:
   ```
   node scripts/logGenerator.js --interval 30
   ```
   This will generate logs every 30 seconds.

### Viewing Logs

1. In the Admin Unified Tracking dashboard, click the "Logs" icon (history icon) for any user/vehicle

2. The logs modal will display all tracking data for that user, including:
   - GPS location data
   - SIM connectivity data
   - Fastag transaction data

3. Use the filter buttons to show only specific types of logs

## API Endpoints

### Unified Tracking API

- `GET /api/unified-tracking/user/:userId` - Get logs for a specific user
- `GET /api/unified-tracking/vehicle/:vehicleId` - Get logs for a specific vehicle
- `GET /api/unified-tracking/task/:taskId` - Get logs for a specific task allocation
- `POST /api/unified-tracking/create` - Create a new log entry
- `POST /api/unified-tracking/generate-random` - Generate random logs (admin only)
- `GET /api/unified-tracking/stats` - Get dashboard statistics

## Data Structure

The unified tracking system uses a single model to store all types of tracking data:

```javascript
{
  user_id: ObjectId,       // Reference to User
  vehicle_id: ObjectId,    // Reference to Vehicle
  task_id: ObjectId,       // Reference to TaskAllocation
  log_type: String,        // 'gps', 'sim', or 'fastag'
  latitude: Number,        // Common to all types
  longitude: Number,       // Common to all types
  timestamp: Date,         // When the log was created
  
  // GPS specific fields
  speed: Number,           // Vehicle speed in km/h
  heading: Number,         // Direction in degrees
  
  // SIM specific fields
  sim_number: String,      // SIM card number
  signal_strength: Number, // Signal strength in dBm
  network_type: String,    // '2G', '3G', '4G', '5G'
  connection_status: Boolean, // Whether connected or not
  
  // Fastag specific fields
  toll_name: String,       // Name of toll plaza
  toll_amount: Number,     // Amount charged
  fastag_id: String,       // Fastag ID
  transaction_id: String   // Transaction reference
}
```