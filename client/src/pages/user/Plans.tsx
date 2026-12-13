
import { useState } from "react";
import { Check, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import api from "../../services/api";

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
  theme?: {
    color: string;
  };
}

type PlanName = "free" | "pro" | "enterprise";
type BillingCycle = "monthly" | "yearly";

const plans = [
  {
    name: "Free",
    value: "free" as PlanName,
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: "Get started with basic features.",
    features: [
      "Basic dashboard access",
      "Limited analytics",
      "Basic reports",
    ],
  },
  {
    name: "Pro",
    value: "pro" as PlanName,
    monthlyPrice: 499,
    yearlyPrice: 4999,
    description: "For growing businesses.",
    features: [
      "Advanced analytics",
      "Detailed reports",
      "Subscription tracking",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    value: "enterprise" as PlanName,
    monthlyPrice: 699,
    yearlyPrice: 6999,
    description: "For larger businesses.",
    features: [
      "All Pro features",
      "Advanced platform insights",
      "Detailed usage analytics",
      "Dedicated support",
    ],
  },
];

const loadRazorpayScript = () => {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const Plans = () => {
  const [billingCycle, setBillingCycle] =
    useState<BillingCycle>("monthly");

  const [loadingPlan, setLoadingPlan] =
    useState<PlanName | null>(null);

  const [message, setMessage] = useState("");


const handleChoosePlan = async (plan: (typeof plans)[number]) => {
  try {
    setLoadingPlan(plan.value);
    setMessage("");

    const price =
      billingCycle === "monthly"
        ? plan.monthlyPrice
        : plan.yearlyPrice;

    // Step 1: Create subscription
    const subscriptionResponse = await api.post(
      "/subscription/create",
      {
        plan: plan.value,
        billing_cycle:
          plan.value === "free" ? null : billingCycle,
      }
    );

    const responseData = subscriptionResponse.data;

    const subscription =
      responseData.subscription ??
      responseData.data?.subscription ??
      responseData.data ??
      responseData;

    if (!subscription?._id) {
      throw new Error("Subscription could not be created.");
    }

    // Free plan does not require payment
    if (plan.value === "free") {
      setMessage("Free plan activated successfully!");
      setLoadingPlan(null);
      return;
    }

    // Step 2: Load Razorpay Checkout
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error("Unable to load Razorpay Checkout.");
    }

    // Step 3: Create Razorpay order
    const orderResponse = await api.post(
      "/transaction/create-order",
      {
        subscriptionId: subscription._id,
      }
    );

   const order = orderResponse.data;

if (!order.razorpayOrderId || !order.key) {
  throw new Error("Razorpay order details are missing.");
}

    // Step 4: Open Razorpay Checkout
    const options: RazorpayOptions = {
      order_id: order.razorpayOrderId,
      key: order.key,
      amount: order.amount,
      currency: order.currency || "INR",
      name: "AnalyticsPro",
      description: `${plan.name} Subscription`,

      handler: async (paymentResponse) => {
        try {
          setMessage("Verifying your payment...");

          // Step 5: Verify payment on backend
          await api.post("/transaction/verify-payment", {
            razorpay_order_id:
              paymentResponse.razorpay_order_id,
            razorpay_payment_id:
              paymentResponse.razorpay_payment_id,
            razorpay_signature:
              paymentResponse.razorpay_signature,
          });

          setMessage(
            "Payment successful! Your subscription is now active."
          );

          setLoadingPlan(null);

          // Refresh after successful verification
          setTimeout(() => {
            window.location.reload();
          }, 1500);

        } catch (error: any) {
          setMessage(
            error.response?.data?.message ||
              "Payment verification failed. Please contact support."
          );

          setLoadingPlan(null);
        }
      },

      modal: {
        ondismiss: () => {
          setMessage(
            "Checkout closed. Your transaction is still pending until payment is verified."
          );

          setLoadingPlan(null);
        },
      },

      theme: {
        color: "#2563EB",
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();

  } catch (error: any) {
    setMessage(
      error.response?.data?.message ||
        error.message ||
        "Something went wrong."
    );

    setLoadingPlan(null);
  }
};


  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
          Choose Your Plan
        </h1>
        <p className="text-gray-500 mt-1 dark:text-gray-400">
          Select a subscription plan that suits your business.
        </p>
      </div>

      {/* Billing Cycle */}
      <div className="flex justify-center">
        <div className="inline-flex bg-gray-100 rounded-lg p-1  dark:bg-gray-800">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`px-5 py-2 rounded-md text-sm font-medium ${
              billingCycle === "monthly"
                ? "bg-white shadow text-blue-600  dark:text-gray-100 dark:bg-gray-700 "
                : "text-gray-400"
            }`}
          >
            Monthly
          </button>

          <button
            onClick={() => setBillingCycle("yearly")}
            className={`px-5 py-2 rounded-md text-sm font-medium ${
              billingCycle === "yearly"
                ? "bg-white shadow text-blue-600  dark:text-gray-100 dark:bg-gray-700 "
                : "text-gray-400"
            }`}
          >
            Yearly
          </button>
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <div className="p-4 rounded-lg bg-blue-50 text-blue-700 text-sm">
          {message}
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 ">
        {plans.map((plan) => {
          const price =
            billingCycle === "monthly"
              ? plan.monthlyPrice
              : plan.yearlyPrice;

          return (
            <div
              key={plan.value}
              className={`bg-white border rounded-2xl p-6 flex flex-col dark:bg-gray-800 ${
                plan.value === "pro"
                  ? "border-blue-500 shadow-lg"
                  : "border-gray-200"
              }`}
            >
              {plan.value === "pro" && (
                <span className="text-xs font-semibold text-blue-600 mb-3">
                  POPULAR PLAN
                </span>
              )}

              <h2 className="text-xl font-bold text-gray-800  dark:text-gray-100">
                {plan.name}
              </h2>

              <p className="text-sm text-gray-500 mt-2  dark:text-gray-400">
                {plan.description}
              </p>

              <div className="mt-6">
                <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  ₹{price.toLocaleString("en-IN")}
                </span>

                <span className="text-gray-500 text-sm">
                  {plan.value === "free"
                    ? " / forever"
                    : billingCycle === "monthly"
                    ? " / month"
                    : " / year"}
                </span>
              </div>

              <div className="border-t border-gray-300 my-6 dark:border-gray-400" />

              <p className="text-sm font-semibold text-gray-700 mb-4  dark:text-gray-500">
                What's included
              </p>

              <ul className="space-y-3 flex-1">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3 text-sm text-gray-600  dark:text-gray-100"
                  >
                    <Check size={17} className="text-green-600" />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleChoosePlan(plan)}
                disabled={loadingPlan !== null}
                className={`mt-8 w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition ${
                  plan.value === "pro"
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                } disabled:opacity-60`}
              >
                {loadingPlan === plan.value ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing...
                  </>
                ) : plan.value === "free" ? (
                  "Get Started"
                ) : (
                  <>
                    <CreditCard size={17} />
                    Choose Plan
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Payment Security */}
      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
        <ShieldCheck size={18} className="text-green-600" />
        Secure payments powered by Razorpay
      </div>
    </div>
  );
};

export default Plans;
