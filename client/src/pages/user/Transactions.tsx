
import { useEffect, useState } from "react";
import { CreditCard, Receipt, CalendarDays } from "lucide-react";
import api from "../../services/api";

interface Transaction {
  _id: string;
  amount: number;
  currency: string;
  status: "paid" | "pending" | "failed";
  paymentGateway: string;
  razorpayPaymentId?: string;
  date?: string;
  createdAt?: string;
  subscriptionId?: {
    plan?: string;
    billing_cycle?: string;
  } | string;
}

const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
          setError("User information not found. Please login again.");
          return;
        }

        const user = JSON.parse(storedUser);
        const userId = user._id || user.id;

        if (!userId) {
          setError("User ID not found.");
          return;
        }

        const response = await api.get(
          `/transaction/history/${userId}?page=1&limit=100`
        );

        setTransactions(response.data.data || []);
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
          "Unable to fetch transaction history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-200 ">
          Transactions
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and track all your payment transactions.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:bg-gray-800 dark:border-none">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3">
            <Receipt className="text-indigo-600" size={23} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-100 ">Total Transactions</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 ">
              {loading ? "..." : transactions.length}
            </h2>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:bg-gray-800">
        <div className="border-b border-gray-200 px-6 py-5">
          <h2 className="font-semibold text-gray-900 dark:text-gray-200">
            Payment History
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading transactions...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-500">
            {error}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center">
            <CreditCard className="mx-auto mb-3 text-gray-400" size={35} />
            <p className="font-medium text-gray-700">
              No transactions yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Your payment history will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-4">Transaction ID</th>
                  <th className="px-6 py-4">Plan</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Gateway</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {transactions.map((transaction) => {
                  const subscription =
                    typeof transaction.subscriptionId === "object"
                      ? transaction.subscriptionId
                      : null;

                  return (
                    <tr key={transaction._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 font-medium text-gray-700 dark:text-gray-300 ">
                        {transaction.razorpayPaymentId ||
                          transaction._id.slice(-10)}
                      </td>

                      <td className="px-6 py-4 capitalize text-gray-700 dark:text-gray-300 ">
                        {subscription?.plan || "—"}
                        {subscription?.billing_cycle
                          ? ` (${subscription.billing_cycle})`
                          : ""}
                      </td>

                      <td className="px-6 py-4 font-semibold text-gray-900 dark:text-gray-300 ">
                        {transaction.currency}{" "}
                        {transaction.amount.toLocaleString("en-IN")}
                      </td>

                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300 ">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(
                            transaction.date || transaction.createdAt
                          )}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                            transaction.status
                          )}`}
                        >
                          {transaction.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 capitalize text-gray-600 dark:text-gray-300 ">
                        {transaction.paymentGateway}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
