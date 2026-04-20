# Splitwise Clone - Full Stack Application

A production-ready expense splitting application built with MERN stack (MongoDB, Express, React, Node.js).

## Features

### User Authentication
- Secure JWT-based authentication
- Password hashing with bcrypt
- Protected routes

### Group Management
- Create groups
- Add members by email
- View group details and members

### Expense Management
- Add expenses with multiple split types:
  - Equal split
  - Exact amount split
  - Percentage split
- Track who paid and who owes
- View expense history

### Balance Calculation
- Automatic balance computation
- Net balance for each user
- Group balance summary
- Real-time updates

### Debt Simplification
- Minimizes number of transactions
- Greedy algorithm implementation
- Optimal settlement suggestions

### Settlement System
- Record payments
- Update balances automatically
- Transaction history

## Tech Stack

**Backend:**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

**Frontend:**
- React.js (Hooks)
- React Router
- Axios
- Tailwind CSS

## Project Structure

```
splitwise-clone/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── groupController.js
│   │   ├── expenseController.js
│   │   ├── balanceController.js
│   │   └── settlementController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   ├── Expense.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── groupRoutes.js
│   │   ├── expenseRoutes.js
│   │   ├── balanceRoutes.js
│   │   └── settlementRoutes.js
│   ├── utils/
│   │   ├── balanceCalculator.js
│   │   └── debtSimplification.js
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── SettlementModal.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Groups.js
│   │   │   ├── CreateGroup.js
│   │   │   ├── GroupDetail.js
│   │   │   ├── AddExpense.js
│   │   │   └── Expenses.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Groups
- `GET /api/groups` - Get all user groups (protected)
- `POST /api/groups` - Create new group (protected)
- `GET /api/groups/:id` - Get single group (protected)
- `POST /api/groups/:id/members` - Add member to group (protected)

### Expenses
- `POST /api/expenses` - Create expense (protected)
- `GET /api/expenses/group/:groupId` - Get group expenses (protected)
- `GET /api/expenses/user` - Get user expenses (protected)

### Balance
- `GET /api/balance/group/:groupId` - Get group balance (protected)
- `GET /api/balance/user` - Get user balance (protected)

### Settlement
- `POST /api/settle` - Record settlement (protected)
- `GET /api/settle/group/:groupId` - Get group settlements (protected)
- `GET /api/settle/user` - Get user settlements (protected)

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB installed and running
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/splitwise
JWT_SECRET=your_jwt_secret_key_here_change_in_production
```

4. Start MongoDB:
```bash
mongod
```

5. Run backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start frontend:
```bash
npm start
```

Frontend will run on `http://localhost:3000`

## Usage Guide

### 1. Register/Login
- Create an account or login with existing credentials
- JWT token is stored in localStorage

### 2. Create a Group
- Click "Create Group" from dashboard
- Enter group name
- Add members by their registered email addresses (comma-separated)

### 3. Add Expenses
- Navigate to a group
- Click "Add Expense"
- Enter description, amount, and select split type
- Choose members to split between

### 4. View Balances
- Dashboard shows your total balance
- Group page shows detailed balance for each member
- Simplified transactions show optimal settlement path

### 5. Settle Debts
- Click "Settle" button on suggested transactions
- Confirm the payment
- Balances update automatically

## Debt Simplification Algorithm

The application uses a greedy algorithm to minimize transactions:

**Example:**
- A owes B ₹500
- B owes C ₹500

**Simplified:**
- A pays C ₹500 (1 transaction instead of 2)

**Implementation:**
1. Calculate net balance for each user
2. Separate creditors (positive balance) and debtors (negative balance)
3. Sort both lists by amount
4. Match largest creditor with largest debtor
5. Settle the minimum of the two amounts
6. Repeat until all debts are settled

## Key Features Explained

### Balance Calculation
- Tracks all expenses and splits
- Considers settlements
- Calculates net balance per user
- Real-time updates

### Split Types
1. **Equal Split**: Amount divided equally among selected members
2. **Exact Split**: Specify exact amount for each member
3. **Percentage Split**: Split by percentage (e.g., 60-40)

### Security
- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with 7-day expiration
- Protected API routes
- Input validation

## Development

### Backend Scripts
```bash
npm start       # Start server
npm run dev     # Start with nodemon (auto-reload)
```

### Frontend Scripts
```bash
npm start       # Start development server
npm run build   # Build for production
npm test        # Run tests
```

## Production Deployment

### Backend
1. Set environment variables
2. Use production MongoDB URI
3. Change JWT_SECRET to strong random string
4. Enable CORS for your frontend domain
5. Use process manager like PM2

### Frontend
1. Update API baseURL to production backend
2. Build: `npm run build`
3. Deploy build folder to hosting service
4. Configure environment variables

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check MONGO_URI in .env

**CORS Error:**
- Backend CORS is configured for all origins in development
- Update CORS settings for production

**Token Invalid:**
- Clear localStorage and login again
- Check JWT_SECRET matches between requests

## Future Enhancements

- Email notifications
- Receipt upload
- Multiple currencies
- Recurring expenses
- Export to CSV/PDF
- Mobile app
- Payment gateway integration

## License

MIT

## Author

Full Stack Developer
