import { toast } from "react-hot-toast"
import { studentEndpoints } from "../apis"
import { apiConnector } from "../apiconnector"
import rzpLogo from "../../assets/Images/logo.png"
import { setPaymentLoading } from "../../slices/courseSlice"
import { resetCart } from "../../slices/cartSlice"

const { COURSE_PAYMENT_API, COURSE_VERIFY_API, SEND_PAYMENT_SUCCESS_EMAIL_API } = studentEndpoints

// We dynamically inject the official Razorpay SDK into our HTML body
function loadScript(src) {
  return new Promise((resolve) => {
    const script = document.createElement("script")
    script.src = src

    script.onload = () => {
      resolve(true)
    }
    script.onerror = () => {
      resolve(false)
    }
    document.body.appendChild(script)
  })
}

// We trigger the purchase flow for our students
export async function buyCourse(token, courses, userDetails, navigate, dispatch) {
  // Only signed-in students are allowed to purchase courses
  if (!token || userDetails?.accountType !== "Student") {
    toast.error("Please sign in as a Student to purchase a course")
    return
  }

  const toastId = toast.loading("Loading...")
  try {
    // We load the script and check if it successfully attached to our DOM
    const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js")

    if (!res) {
      toast.error("Razorpay SDK failed to load")
      return
    }

    // We initiate the order by hitting our backend capturePayment controller
    const orderResponse = await apiConnector("POST", COURSE_PAYMENT_API, { courses }, {
      Authorization: `Bearer ${token}`,
    })

    if (!orderResponse.data.success) {
      throw new Error(orderResponse.data.message)
    }



    // We prepare the configuration options for our live Razorpay modal
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY,
      currency: orderResponse.data.currency,
      amount: orderResponse.data.amount,
      order_id: orderResponse.data.orderId,
      name: "StudyNotion",
      description: "Thank You for Purchasing the Course",
      image: rzpLogo,
      prefill: {
        name: `${userDetails?.name || ""}`,
        email: userDetails.email,
      },
      handler: function (response) {
        // We successfully received payment, now we verify the signature
        sendPaymentSuccessEmail(response, orderResponse.data.amount, token)
        verifyPayment({ ...response, courses }, token, navigate, dispatch)
      },
    }

    // We open the Razorpay payment window for our user
    const paymentObject = new window.Razorpay(options)
    paymentObject.open()
    
    paymentObject.on("payment.failed", function (response) {
      console.error("Payment failed:", response?.error)
      toast.error("Oops, payment failed")
    })
  } catch (error) {
    console.error("Could not make payment:", error)
    toast.error("Could not make Payment")
  }
  toast.dismiss(toastId)
}

// We send a success email to our student
async function sendPaymentSuccessEmail(response, amount, token) {
  try {
    await apiConnector(
      "POST",
      SEND_PAYMENT_SUCCESS_EMAIL_API,
      {
        orderId: response.razorpay_order_id,
        paymentId: response.razorpay_payment_id,
        amount,
      },
      {
        Authorization: `Bearer ${token}`,
      }
    )
  } catch (error) {
    console.error("Could not send payment success email:", error)
  }
}

// We verify the transaction signature with our backend
async function verifyPayment(bodyData, token, navigate, dispatch) {
  const toastId = toast.loading("Verifying Payment....")
  dispatch(setPaymentLoading(true))
  try {
    const response = await apiConnector("POST", COURSE_VERIFY_API, bodyData, {
      Authorization: `Bearer ${token}`,
    })

    if (!response.data.success) {
      throw new Error(response.data.message)
    }

    toast.success("Payment Successful, you are added to the course")
    
    // We clear the cart after our successful transaction
    dispatch(resetCart())
    
    // We redirect our user to their new learning dashboard
    navigate("/dashboard/enrolled-courses")
    
  } catch (error) {
    console.error("Could not verify payment:", error)
    toast.error("Could not verify Payment")
  }
  toast.dismiss(toastId)
  dispatch(setPaymentLoading(false))
}
