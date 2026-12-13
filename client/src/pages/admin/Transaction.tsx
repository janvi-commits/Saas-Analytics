
import { useEffect, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../../services/api";

interface Transaction {
  _id: string;
  userId?: {
    name: string;
    email: string;
  };
  subscriptionId?: {
    plan: string;
    billing_cycle: string;
  };
  amount: number;
  currency: string;
  status: "paid" | "pending" | "failed";
  paymentGateway: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  date: string;
}

interface TransactionResponse {
  success: boolean;
  data: Transaction[];
  pagination: {
    totalTransactions: number;
    totalPages: number;
    currentPage: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  summary: {
    totalTransactions: number;
    pendingTransactions: number;
    successfulTransactions: number;
  };
}

const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
const [pendingTransactions, setPendingTransactions] = useState(0);
const [successfulTransactions, setSuccessfulTransactions] = useState(0);
  const limit = 10;
const fetchTransactions = async () => {
  try {
    setLoading(true);
    setError("");

    const response = await api.get<TransactionResponse>(
      "/transaction/recent",
      {
        params: { page, limit },
      }
    );

    setTransactions(response.data.data || []);

    setTotalPages(
      response.data.pagination?.totalPages || 1
    );

    setTotalTransactions(
      response.data.summary?.totalTransactions || 0
    );

    setPendingTransactions(
      response.data.summary?.pendingTransactions || 0
    );

    setSuccessfulTransactions(
      response.data.summary?.successfulTransactions || 0
    );

  } catch (err: any) {
    setError(
      err.response?.data?.message ||
        "Unable to fetch transactions."
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div> 
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            Transactions
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor and manage all payment transactions.
          </p>
        </div>

        <button
          onClick={fetchTransactions}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Total Transactions */}
      <div className=" rounded-xl p-5 flex items-center gap-4">

      {/* Transaction Summary Cards */}
<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

  {/* Total Transactions */}
  <div className="bg-white rounded-xl p-5 dark:bg-gray-800">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-200">
          Total Transactions
        </p>

        <h2 className="text-2xl font-bold text-gray-800 mt-2 dark:text-gray-200">
          {totalTransactions}
        </h2>

        <p className="text-xs text-gray-500 mt-1">
          All recorded transactions
        </p>
      </div>

      <div className="p-3 bg-blue-50 rounded-lg">
        <CreditCard className="text-blue-600" size={24} />
      </div>
    </div>
  </div>

  {/* Pending Transactions */}
  <div className="bg-white rounded-xl p-5 dark:bg-gray-800">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">
          Pending Transactions
        </p>

        <h2 className="text-2xl font-bold text-yellow-600 mt-2">
          {pendingTransactions}
        </h2>

        <p className="text-xs text-gray-500 mt-1">
          Awaiting payment confirmation
        </p>
      </div>

      <div className="p-3 bg-yellow-50 rounded-lg">
        <RefreshCw className="text-yellow-600" size={24} />
      </div>
    </div>
  </div>

  {/* Successful Transactions */}
  <div className="bg-white rounded-xl p-5 dark:bg-gray-800">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">
          Successful Transactions
        </p>

        <h2 className="text-2xl font-bold text-green-600 mt-2">
          {successfulTransactions}
        </h2>

        <p className="text-xs text-gray-500 mt-1">
          Successfully completed payments
        </p>
      </div>

      <div className="p-3 bg-green-50 rounded-lg">
        <CreditCard className="text-green-600" size={24} />
      </div>
    </div>
  </div>

</div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl overflow-hidden dark:bg-gray-800">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 dark:text-gray-200">
            Recent Transactions
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading transactions...
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-red-600 mb-3">{error}</p>
            <button
              onClick={fetchTransactions}
              className="text-blue-600 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard
              size={36}
              className="mx-auto text-gray-300 mb-3"
            />
            <p className="font-medium text-gray-700">
              No transactions found
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Transactions will appear here when payments are initiated.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">User</th>
                    <th className="px-5 py-4 font-medium">Plan</th>
                    <th className="px-5 py-4 font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Gateway</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Payment ID</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction._id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-600"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800 dark:text-gray-200 ">
                          {transaction.userId?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 ">
                          {transaction.userId?.email || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4 capitalize text-gray-700 dark:text-gray-200 ">
                        {transaction.subscriptionId?.plan || "—"}
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {transaction.subscriptionId?.billing_cycle || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-800 dark:text-gray-200 ">
                        {formatAmount(
                          transaction.amount,
                          transaction.currency
                        )}
                      </td>

                      <td className="px-5 py-4 capitalize text-gray-600 dark:text-gray-200 ">
                        {transaction.paymentGateway}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(
                            transaction.status
                          )}`}
                        >
                          {transaction.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600 whitespace-nowrap dark:text-gray-200 ">
                        {formatDate(transaction.date)}
                      </td>

                      <td className="px-5 py-4 text-gray-500 text-xs dark:text-gray-200">
                        {transaction.razorpayPaymentId || "Not paid"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between gap-3 p-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="p-2 border rounded-lg disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="p-2 border rounded-lg disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Transactions;
