import express from "express";
import cors from "cors"
import userRoutes from "./routes/UserRoutes"
import subscriptionRoutes from "./routes/SubscriptionRoutes"
import paymentRoutes from "./routes/TransactionRoutes"
import analyticsRoutes from "./routes/AnalyticsRoutes"
import authRoutes from './routes/AuthRoutes';
import transactionRoutes from './routes/TransactionRoutes';


const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/users", userRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/transaction', transactionRoutes);

app.get("/api/health", (req, res) => {
    res.json({
        success : true,
         message: "SaaS Analytics API is running 🚀",
    })
})

export default app;