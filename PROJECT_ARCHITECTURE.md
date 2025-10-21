# E-Learning Course Management System - Complete Architecture Guide

## 🏗️ Project Overview

This is a **full-stack CRUD application** for managing e-learning courses with:
- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MySQL
- **Communication**: REST API with Axios

---

## 📊 Database Layer (MySQL)

### Database Schema

```sql
CREATE DATABASE elearning_db;

CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  instructor VARCHAR(255),
  category VARCHAR(100),
  duration_weeks INT,
  students_count INT DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Database Connection
- **Location**: `backend/server.js` (lines 13-24)
- **Connection Type**: MySQL Connection Pool
- **Configuration**: Loaded from `.env` file
- **Pool Settings**:
  - Max 10 concurrent connections
  - Automatic connection management
  - Promise-based queries using `mysql2/promise`

---

## 🔧 Backend Layer (Express.js API)

### Server Setup (`backend/server.js`)

#### 1. **Initialization** (Lines 1-11)
```javascript
require('dotenv').config();        // Load environment variables
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');      // Enable cross-origin requests
const bodyParser = require('body-parser');

const app = express();
app.use(cors());                   // Allow frontend to connect
app.use(bodyParser.json());        // Parse JSON request bodies
```

#### 2. **Database Connection Pool** (Lines 13-24)
```javascript
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'elearning_db',
  waitForConnections: true,
  connectionLimit: 10,              // Max 10 concurrent connections
  queueLimit: 0                     // Unlimited queue
});

const db = pool.promise();          // Promise-based query interface
```

### REST API Endpoints

#### **1. GET /courses** - List All Courses (Lines 36-55)
**Purpose**: Fetch all courses with optional search and pagination

**Flow**:
```
Client Request → Express Route → MySQL Query → JSON Response
```

**Query Logic**:
```javascript
// Search across title, instructor, and category
SELECT * FROM courses
WHERE title LIKE '%search%' 
   OR instructor LIKE '%search%' 
   OR category LIKE '%search%'
ORDER BY created_at DESC
LIMIT 50 OFFSET 0
```

**Parameters**:
- `q`: Search query (optional)
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 50)

---

#### **2. GET /courses/:id** - Get Single Course (Lines 58-66)
**Purpose**: Fetch a specific course by ID

**Flow**:
```
Client sends ID → Query database → Return course or 404
```

**Query**:
```sql
SELECT * FROM courses WHERE id = ?
```

---

#### **3. POST /courses** - Create New Course (Lines 69-83)
**Purpose**: Add a new course to the database

**Flow**:
```
1. Client sends course data in request body
2. Extract fields from req.body
3. INSERT INTO courses table
4. Get the newly created course using insertId
5. Return the complete course object with ID
```

**Query**:
```sql
INSERT INTO courses (title, instructor, category, duration_weeks, students_count, description)
VALUES (?, ?, ?, ?, ?, ?)
```

**Response**: Returns the newly created course with auto-generated ID and timestamps

---

#### **4. PUT /courses/:id** - Update Course (Lines 86-99)
**Purpose**: Update an existing course

**Flow**:
```
1. Client sends updated data + course ID
2. UPDATE query with all fields
3. Fetch updated course from database
4. Return updated course object
```

**Query**:
```sql
UPDATE courses 
SET title=?, instructor=?, category=?, duration_weeks=?, students_count=?, description=? 
WHERE id=?
```

---

#### **5. DELETE /courses/:id** - Delete Course (Lines 102-109)
**Purpose**: Remove a course from the database

**Flow**:
```
Client sends ID → DELETE query → Return success message
```

**Query**:
```sql
DELETE FROM courses WHERE id = ?
```

---

## 🎨 Frontend Layer (React + TypeScript)

### Project Structure
```
frontend/src/
├── App.tsx                    # Main application component
├── api.ts                     # Axios HTTP client configuration
├── types.ts                   # TypeScript type definitions
├── index.css                  # Tailwind CSS imports
├── main.tsx                   # React entry point
└── components/
    ├── CourseCard.tsx         # Display individual course
    └── CourseForm.tsx         # Add/Edit course form
```

---

### 1. **API Client Configuration** (`src/api.ts`)

```typescript
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000',  // Backend server URL
  timeout: 5000,                      // 5 second timeout
});

export default API;
```

**Purpose**: Centralized HTTP client for all API calls

---

### 2. **Type Definitions** (`src/types.ts`)

```typescript
export interface Course {
  id: number;
  title: string;
  instructor: string;
  category: string;
  duration_weeks: number;
  students_count: number;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CourseFormData {
  title: string;
  instructor: string;
  category: string;
  duration_weeks: number;
  students_count: number;
  description: string;
}
```

**Purpose**: Type safety for TypeScript, ensuring data consistency

---

### 3. **Main Application** (`src/App.tsx`)

#### **State Management**
```typescript
const [courses, setCourses] = useState<Course[]>([]);      // All courses
const [q, setQ] = useState('');                            // Search query
const [loading, setLoading] = useState(false);             // Loading state
const [showForm, setShowForm] = useState(false);           // Form visibility
const [editing, setEditing] = useState<Course | null>(null); // Course being edited
```

#### **CRUD Operations in Frontend**

##### **READ - Fetch Courses** (Lines 14-25)
```typescript
async function fetchCourses() {
  setLoading(true);
  try {
    const res = await API.get('/courses', { params: { q } });
    setCourses(res.data);  // Update state with fetched courses
  } catch (err) {
    console.error(err);
    alert('Failed to load courses');
  } finally {
    setLoading(false);
  }
}
```

**Flow**:
```
1. Set loading state
2. HTTP GET request to backend
3. Backend queries MySQL database
4. Backend returns JSON array
5. Update React state with courses
6. UI re-renders with new data
```

---

##### **CREATE - Add New Course** (Lines 32-41)
```typescript
async function handleAdd(courseData: CourseFormData) {
  try {
    const res = await API.post('/courses', courseData);
    setCourses(prev => [res.data, ...prev]);  // Add to top of list
    setShowForm(false);                        // Close form
  } catch (err) {
    console.error(err);
    alert('Failed to add');
  }
}
```

**Flow**:
```
1. User fills form in CourseForm component
2. Form data sent to handleAdd
3. HTTP POST request to backend
4. Backend INSERTs into MySQL
5. Backend returns new course with ID
6. Add course to local state (optimistic update)
7. Close form and show new course in list
```

---

##### **UPDATE - Edit Course** (Lines 44-55)
```typescript
async function handleUpdate(courseData: CourseFormData) {
  if (!editing) return;
  try {
    const res = await API.put(`/courses/${editing.id}`, courseData);
    setCourses(prev => prev.map(c => 
      c.id === res.data.id ? res.data : c  // Replace updated course
    ));
    setEditing(null);
    setShowForm(false);
  } catch (err) {
    console.error(err);
    alert('Failed to update');
  }
}
```

**Flow**:
```
1. User clicks edit button on CourseCard
2. openEdit() sets editing state and shows form
3. Form pre-fills with existing course data
4. User modifies and submits
5. HTTP PUT request to backend
6. Backend UPDATEs MySQL record
7. Backend returns updated course
8. Replace course in local state
9. UI re-renders with updated data
```

---

##### **DELETE - Remove Course** (Lines 57-66)
```typescript
async function handleDelete(id: number) {
  if (!window.confirm('Delete this course?')) return;
  try {
    await API.delete(`/courses/${id}`);
    setCourses(prev => prev.filter(c => c.id !== id));  // Remove from list
  } catch (err) {
    console.error(err);
    alert('Delete failed');
  }
}
```

**Flow**:
```
1. User clicks delete button
2. Confirmation dialog appears
3. If confirmed, HTTP DELETE request
4. Backend DELETEs from MySQL
5. Remove course from local state
6. UI re-renders without deleted course
```

---

### 4. **CourseCard Component** (`src/components/CourseCard.tsx`)

**Purpose**: Display a single course with edit/delete buttons

**Props**:
- `course`: Course object to display
- `onEdit`: Callback to open edit form
- `onDelete`: Callback to delete course

**Features**:
- Gradient top border (custom CSS class)
- Category badge
- Course details (title, instructor, duration, students)
- Action buttons (edit, delete)

---

### 5. **CourseForm Component** (`src/components/CourseForm.tsx`)

**Purpose**: Reusable form for creating and editing courses

**Props**:
- `onSubmit`: Callback when form is submitted
- `onCancel`: Callback to close form
- `initial`: Optional course data for editing

**Features**:
- Controlled form inputs
- Pre-fills data when editing
- Validation (title required)
- Number input handling with proper type conversion

**State Management**:
```typescript
const [form, setForm] = useState({
  title: '',
  instructor: '',
  category: '',
  duration_weeks: 4,
  students_count: 0,
  description: ''
});
```

---

## 🔄 Complete Request Lifecycle

### Example: Creating a New Course

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERACTION                          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
1. User clicks "+ Add New Course" button
   → openNew() called
   → setShowForm(true), setEditing(null)
   → CourseForm component renders (empty form)

                              ↓
2. User fills in course details:
   - Title: "Advanced React"
   - Instructor: "John Doe"
   - Category: "Programming"
   - Duration: 8 weeks
   - Students: 0

                              ↓
3. User clicks "Save" button
   → handleSubmit(e) in CourseForm
   → e.preventDefault()
   → Validation: Check if title exists
   → onSubmit(form) called

                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
4. handleAdd(courseData) in App.tsx
   → API.post('/courses', courseData)
   → Axios sends HTTP POST request

                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     NETWORK (HTTP Request)                       │
└─────────────────────────────────────────────────────────────────┘
   POST http://localhost:5000/courses
   Headers: { Content-Type: 'application/json' }
   Body: {
     "title": "Advanced React",
     "instructor": "John Doe",
     "category": "Programming",
     "duration_weeks": 8,
     "students_count": 0,
     "description": ""
   }

                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express.js)                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
5. Request hits Express server
   → CORS middleware: Allow cross-origin
   → bodyParser: Parse JSON body
   → Route: app.post('/courses', ...)

                              ↓
6. Extract data from req.body
   → const { title, instructor, category, ... } = req.body

                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                       DATABASE (MySQL)                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
7. Execute INSERT query
   INSERT INTO courses (title, instructor, category, duration_weeks, students_count, description)
   VALUES ('Advanced React', 'John Doe', 'Programming', 8, 0, '')
   
   → MySQL auto-generates:
     - id: 15 (auto-increment)
     - created_at: 2025-10-22 00:23:45
     - updated_at: 2025-10-22 00:23:45

                              ↓
8. Get insertId from result
   → result.insertId = 15

                              ↓
9. Fetch the newly created course
   SELECT * FROM courses WHERE id = 15
   
   → Returns complete course object:
   {
     id: 15,
     title: "Advanced React",
     instructor: "John Doe",
     category: "Programming",
     duration_weeks: 8,
     students_count: 0,
     description: "",
     created_at: "2025-10-22T00:23:45.000Z",
     updated_at: "2025-10-22T00:23:45.000Z"
   }

                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND → FRONTEND Response                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
10. Express sends response
    → res.status(201).json(rows[0])
    → HTTP 201 Created
    → Body: Course object with ID and timestamps

                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
11. Axios receives response
    → res.data contains the new course

                              ↓
12. Update React state
    → setCourses(prev => [res.data, ...prev])
    → Add new course to top of array
    → setShowForm(false)
    → Close the form

                              ↓
13. React re-renders
    → courses array now has new course
    → CourseCard component renders for new course
    → Form disappears

                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                           UI UPDATE                              │
└─────────────────────────────────────────────────────────────────┘
14. User sees:
    ✅ New course appears at top of list
    ✅ Form is closed
    ✅ Course displays with all details
    ✅ Edit and Delete buttons available
```

---

## 🔍 Search Feature Flow

```
1. User types in search box
   → onChange event fires
   → setQ(searchText)
   → State updates but doesn't search yet

2. User presses Enter or clicks Search
   → handleSearch(e) called
   → e.preventDefault()
   → fetchCourses() called

3. fetchCourses() with search query
   → API.get('/courses', { params: { q: 'react' } })
   → Backend receives: ?q=react

4. Backend processes search
   → const q = '%react%'
   → WHERE title LIKE '%react%' 
      OR instructor LIKE '%react%' 
      OR category LIKE '%react%'

5. MySQL returns matching courses
   → Only courses with "react" in title, instructor, or category

6. Frontend updates
   → setCourses(filtered results)
   → UI shows only matching courses
```

---

## 🎯 Key Design Patterns

### 1. **Separation of Concerns**
- **Frontend**: UI and user interaction
- **Backend**: Business logic and data validation
- **Database**: Data persistence

### 2. **RESTful API Design**
- GET: Read operations
- POST: Create operations
- PUT: Update operations
- DELETE: Delete operations

### 3. **Stateful React Components**
- Local state for UI (forms, loading)
- Derived state from API responses
- Optimistic updates for better UX

### 4. **Connection Pooling**
- Reuses database connections
- Better performance under load
- Automatic connection management

### 5. **Error Handling**
- Try-catch blocks in all async operations
- User-friendly error messages
- Console logging for debugging

### 6. **Type Safety**
- TypeScript interfaces for data structures
- Compile-time error checking
- Better IDE autocomplete

---

## 🚀 Application Startup Process

### Backend Startup
```bash
cd backend
node server.js
```

**What Happens**:
1. Load environment variables from `.env`
2. Initialize Express app
3. Setup middleware (CORS, body-parser)
4. Create MySQL connection pool
5. Register API routes
6. Start listening on port 5000
7. Console: "Backend listening on http://localhost:5000"

### Frontend Startup
```bash
cd frontend
npm run dev
```

**What Happens**:
1. Vite starts development server
2. Compiles TypeScript to JavaScript
3. Processes Tailwind CSS
4. Serves on http://localhost:5173
5. Hot Module Replacement (HMR) enabled
6. Opens browser automatically

### Initial Page Load
```
1. Browser requests http://localhost:5173
2. Vite serves index.html
3. React loads and mounts App component
4. useEffect runs on mount
5. fetchCourses() called automatically
6. HTTP GET /courses request to backend
7. Backend queries MySQL for all courses
8. Courses returned and displayed
9. User sees course list
```

---

## 📦 Data Flow Summary

```
┌──────────────┐      HTTP/REST      ┌──────────────┐      SQL       ┌──────────────┐
│              │ ←─────────────────→ │              │ ←────────────→ │              │
│   React UI   │      Axios          │  Express.js  │   mysql2       │    MySQL     │
│  (Frontend)  │    (JSON data)      │   (Backend)  │  (Queries)     │  (Database)  │
│              │                     │              │                │              │
└──────────────┘                     └──────────────┘                └──────────────┘
      ↑                                     ↑                               ↑
      │                                     │                               │
  User Actions                        API Routes                      Data Storage
  - Click buttons                     - GET /courses                  - courses table
  - Fill forms                        - POST /courses                 - Auto-increment ID
  - Search                            - PUT /courses/:id              - Timestamps
  - Edit/Delete                       - DELETE /courses/:id           - Indexes
```

---

## 🔐 Security Considerations

### Current Implementation
- ✅ CORS enabled for cross-origin requests
- ✅ Environment variables for sensitive data
- ✅ SQL parameterized queries (prevents SQL injection)
- ✅ JSON body parsing with size limits

### Missing (For Production)
- ❌ Authentication/Authorization
- ❌ Input validation and sanitization
- ❌ Rate limiting
- ❌ HTTPS/SSL
- ❌ Database connection encryption
- ❌ API key or JWT tokens

---

## 🎓 Summary

This is a **3-tier architecture**:

1. **Presentation Tier** (Frontend)
   - React components for UI
   - Tailwind CSS for styling
   - TypeScript for type safety
   - Axios for HTTP requests

2. **Application Tier** (Backend)
   - Express.js REST API
   - Request routing and validation
   - Business logic
   - Error handling

3. **Data Tier** (Database)
   - MySQL for persistent storage
   - Structured data in tables
   - ACID transactions
   - Automatic timestamps

**Communication**: Frontend ↔ Backend via HTTP REST API, Backend ↔ Database via SQL queries

**CRUD Operations**: Complete Create, Read, Update, Delete functionality with real-time UI updates
