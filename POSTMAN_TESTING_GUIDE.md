# 📬 Postman Testing Guide - Fitness Platform API

Complete step-by-step guide to test your Fitness Platform API using Postman.

---

## Step 1: Download & Install Postman

1. Go to https://www.postman.com/downloads/
2. Download Postman for Windows
3. Install and open Postman

---

## Step 2: Create a New Collection

1. Click **"Collections"** in the left sidebar
2. Click **"+"** or **"New Collection"**
3. Name it: `Fitness Platform API`
4. Click **"Create"**

---

## Step 3: Set Up Base URL Variable

1. In your collection, click the **"Variables"** tab
2. Add a new variable:
   - **Variable**: `baseUrl`
   - **Initial Value**: `http://localhost:9090`
   - **Current Value**: `http://localhost:9090`
3. Click **"Save"**

---

## 🧪 Test Requests (Step by Step)

### Test 1: Health Check ✅

**Purpose**: Verify the API is running

1. Click **"Add request"** in your collection
2. Name it: `Health Check`
3. Set method to: **GET**
4. URL: `{{baseUrl}}/actuator/health`
5. Click **"Send"**

**Expected Response** (200 OK):
```json
{
  "status": "UP"
}
```

---

### Test 2: Create a User (POST) ➕

**Purpose**: Create a new user in the system

1. Add new request: `Create User`
2. Set method to: **POST**
3. URL: `{{baseUrl}}/api/users`
4. Go to **"Headers"** tab:
   - Key: `Content-Type`
   - Value: `application/json`
5. Go to **"Body"** tab:
   - Select **"raw"**
   - Select **"JSON"** from dropdown
6. Paste this JSON:

```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "birthDate": "1990-05-15",
  "gender": "MALE",
  "weight": 80.5,
  "height": 180.0,
  "experienceLevel": "BEGINNER",
  "primaryGoal": "MUSCLE_GAIN"
}
```

7. Click **"Send"**

**Expected Response** (201 Created):
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "birthDate": "1990-05-15",
  "gender": "MALE",
  "weight": 80.5,
  "height": 180.0,
  "experienceLevel": "BEGINNER",
  "primaryGoal": "MUSCLE_GAIN",
  "role": "USER",
  "isActive": true,
  "emailVerified": false
}
```

**💡 Important**: Copy the `id` from the response - you'll need it for the next tests!

---

### Test 3: Get All Users (GET) 📋

**Purpose**: List all users with pagination

1. Add new request: `Get All Users`
2. Set method to: **GET**
3. URL: `{{baseUrl}}/api/users`
4. Optional - Add query parameters:
   - Go to **"Params"** tab
   - Key: `page`, Value: `0`
   - Key: `size`, Value: `20`
5. Click **"Send"**

**Expected Response** (200 OK):
```json
{
  "content": [
    {
      "id": "...",
      "email": "john.doe@example.com",
      "firstName": "John",
      ...
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20
  },
  "totalElements": 1,
  "totalPages": 1
}
```

---

### Test 4: Get User by ID (GET) 🔍

**Purpose**: Get a specific user

1. Add new request: `Get User by ID`
2. Set method to: **GET**
3. URL: `{{baseUrl}}/api/users/YOUR_USER_ID_HERE`
   - Replace `YOUR_USER_ID_HERE` with the ID you copied from Test 2
   - Example: `{{baseUrl}}/api/users/a1b2c3d4-e5f6-7890-abcd-ef1234567890`
4. Click **"Send"**

**Expected Response** (200 OK):
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "john.doe@example.com",
  "firstName": "John",
  ...
}
```

---

### Test 5: Update User (PUT) ✏️

**Purpose**: Update user information

1. Add new request: `Update User`
2. Set method to: **PUT**
3. URL: `{{baseUrl}}/api/users/YOUR_USER_ID_HERE`
4. Go to **"Headers"** tab:
   - Key: `Content-Type`
   - Value: `application/json`
5. Go to **"Body"** tab → **"raw"** → **"JSON"**
6. Paste this JSON:

```json
{
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "birthDate": "1990-05-15",
  "gender": "MALE",
  "weight": 82.0,
  "height": 180.0,
  "experienceLevel": "INTERMEDIATE",
  "primaryGoal": "STRENGTH",
  "isActive": true,
  "emailVerified": false
}
```

7. Click **"Send"**

**Expected Response** (200 OK): Updated user data

---

### Test 6: Delete User (DELETE) 🗑️

**Purpose**: Delete a user

1. Add new request: `Delete User`
2. Set method to: **DELETE**
3. URL: `{{baseUrl}}/api/users/YOUR_USER_ID_HERE`
4. Click **"Send"**

**Expected Response** (204 No Content): Empty response body

---

## 🎯 Test Different Scenarios

### Test 7: Create User with Weak Password ❌

**Purpose**: Test password validation

1. Duplicate the "Create User" request
2. Name it: `Create User - Weak Password`
3. Change the password to: `"password": "weak"`
4. Click **"Send"**

**Expected Response** (400 Bad Request):
```json
{
  "status": 400,
  "message": "Validation failed",
  "timestamp": "...",
  "path": "/api/users",
  "errors": {
    "password": "Password must contain at least one uppercase letter, one lowercase letter, and one digit"
  }
}
```

---

### Test 8: Create User with Duplicate Email ❌

**Purpose**: Test email uniqueness

1. Try to create another user with the same email as before
2. Click **"Send"**

**Expected Response** (409 Conflict):
```json
{
  "status": 409,
  "message": "Email already in use",
  "timestamp": "...",
  "path": "/api/users"
}
```

---

### Test 9: Get Non-Existent User ❌

**Purpose**: Test error handling

1. Add new request: `Get Non-Existent User`
2. Method: **GET**
3. URL: `{{baseUrl}}/api/users/00000000-0000-0000-0000-000000000000`
4. Click **"Send"**

**Expected Response** (404 Not Found):
```json
{
  "status": 404,
  "message": "User ... not found",
  "timestamp": "...",
  "path": "/api/users/..."
}
```

---

## 📊 Advanced: Using Tests Tab

Add automatic tests to your requests:

1. Go to any request
2. Click **"Tests"** tab
3. Add this script:

```javascript
// Test for successful response
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Test response time
pm.test("Response time is less than 500ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(500);
});

// Test JSON response
pm.test("Response is JSON", function () {
    pm.response.to.be.json;
});
```

4. Click **"Send"**
5. View test results in the **"Test Results"** section

---

## 🔄 Using Collection Runner

Test all requests at once:

1. Click your collection name
2. Click **"Run"** button (▶️)
3. Select all requests you want to run
4. Click **"Run Fitness Platform API"**
5. View the results showing which tests passed/failed

---

## 💾 Save & Export Collection

**Export for team/backup:**
1. Right-click your collection
2. Click **"Export"**
3. Choose **"Collection v2.1"**
4. Save the JSON file

**Import later:**
1. Click **"Import"** button
2. Select your exported JSON file

---

## 🎨 Pro Tips

### Tip 1: Use Environment Variables

Create different environments (Dev, Production):
1. Click the **"Environments"** dropdown
2. Click **"+"** to add new environment
3. Set different `baseUrl` values for each

### Tip 2: Save User ID Automatically

In the "Create User" request Tests tab:
```javascript
// Auto-save user ID for other requests
pm.test("Save user ID", function () {
    var jsonData = pm.response.json();
    pm.environment.set("userId", jsonData.id);
});
```

Then use `{{userId}}` in other requests!

### Tip 3: Create Multiple Users at Once

Use the Collection Runner with a CSV file:

1. Create `users.csv`:
```csv
email,password,firstName,lastName,gender
user1@test.com,Password123,John,Doe,MALE
user2@test.com,Password456,Jane,Smith,FEMALE
```

2. In Collection Runner, upload the CSV
3. Use `{{email}}`, `{{password}}`, etc. in your request body

---

## 📝 Quick Reference Sheet

| Request | Method | Endpoint | Body Required |
|---------|--------|----------|---------------|
| Health Check | GET | `/actuator/health` | No |
| Create User | POST | `/api/users` | Yes |
| Get All Users | GET | `/api/users` | No |
| Get User by ID | GET | `/api/users/{id}` | No |
| Update User | PUT | `/api/users/{id}` | Yes |
| Delete User | DELETE | `/api/users/{id}` | No |

---

## 🎯 Valid Enum Values

### Gender
- `MALE`
- `FEMALE`

### Experience Level
- `BEGINNER`
- `INTERMEDIATE`
- `ADVANCED`

### Primary Goal
- `MUSCLE_GAIN`
- `FAT_LOSS`
- `STRENGTH`
- `ENDURANCE`
- `GENERAL_FITNESS`

### User Role
- `USER`
- `ADMIN`
- `PREMIUM`

---

## 🔒 Password Requirements

- Minimum 8 characters
- Maximum 100 characters
- Must contain at least one uppercase letter (A-Z)
- Must contain at least one lowercase letter (a-z)
- Must contain at least one digit (0-9)

**Valid examples:**
- `SecurePass123`
- `MyPassword1`
- `Test1234`

**Invalid examples:**
- `password` (no uppercase, no digit)
- `PASSWORD123` (no lowercase)
- `Password` (no digit)
- `Pass1` (too short)

---

## 🐛 Common Issues & Solutions

### Issue 1: Connection Refused
**Error**: `Could not send request`
**Solution**: Check if Docker containers are running:
```bash
docker-compose ps
```

### Issue 2: 404 Not Found on All Endpoints
**Error**: `404 Not Found`
**Solution**: Verify the base URL is `http://localhost:9090` (not 8080)

### Issue 3: 400 Bad Request
**Error**: `Validation failed`
**Solution**: Check that your JSON matches the required format and all required fields are present

### Issue 4: 409 Conflict
**Error**: `Email already in use`
**Solution**: Use a different email address or delete the existing user first

---

## 📚 Additional Resources

- [Main README](README.md) - Project overview and setup
- [Docker Guide](DOCKER_GUIDE.md) - Docker commands and troubleshooting
- [Postman Documentation](https://learning.postman.com/) - Official Postman learning resources

---

## 🎓 Learning Path

1. ✅ Start with **Health Check** to verify API is running
2. ✅ **Create a User** to add data
3. ✅ **Get All Users** to see the list
4. ✅ **Get User by ID** to fetch specific user
5. ✅ **Update User** to modify data
6. ✅ Test **error scenarios** (weak password, duplicate email)
7. ✅ **Delete User** to clean up
8. ✅ Use **automated tests** in Tests tab
9. ✅ Run **Collection Runner** for bulk testing
10. ✅ **Export collection** to share with team

---

Happy Testing! 🚀

For issues or questions, check the main [README.md](README.md) or [DOCKER_GUIDE.md](DOCKER_GUIDE.md).
