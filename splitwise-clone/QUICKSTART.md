# Quick Start Guide - Splitwise Clone

## Run the Application

### Terminal 1 - Start MongoDB
```bash
mongod
```

### Terminal 2 - Start Backend
```bash
cd c:\fullstackproject\splitwise-clone\backend
npm run dev
```
Backend runs on: http://localhost:5000

### Terminal 3 - Start Frontend
```bash
cd c:\fullstackproject\splitwise-clone\frontend
npm start
```
Frontend runs on: http://localhost:3000

## Test the Application

1. **Register**: Create account at http://localhost:3000/register
2. **Login**: Login with your credentials
3. **Create Group**: Add a group with member emails
4. **Add Expense**: Create an expense in the group
5. **View Balance**: See who owes whom
6. **Settle**: Record a payment

## Project Complete! ✅

All features implemented:
- ✅ User Authentication (JWT + bcrypt)
- ✅ Group Management
- ✅ Expense Management (Equal/Exact/Percentage splits)
- ✅ Balance Calculation
- ✅ Debt Simplification Algorithm
- ✅ Settlement System
- ✅ Responsive UI with Tailwind CSS
- ✅ Complete REST API
- ✅ Production-ready architecture
