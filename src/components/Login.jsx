import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react"; // For password toggle

export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true); // toggle login/signup
  const [useOtp, setUseOtp] = useState(false); // OTP mode
  const [name, setName] = useState(""); // signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (useOtp) {
      console.log("Login with OTP:", otp);
      alert("Logged in via OTP!");
      navigate("/home");
    } else if (isLogin) {
      console.log("Login:", { email, password });
      alert("Logged in successfully!");
      navigate("/home");
    } else {
      console.log("Signup:", { name, email, password });
      alert("Account created successfully!");
      setIsLogin(true);
    }

    // Clear fields
    setEmail("");
    setPassword("");
    setOtp("");
    setName("");
  };

  const handleForgotPassword = () => {
    if (!email) {
      alert("Please enter your email to reset password.");
      return;
    }
    alert(`Password reset link sent to ${email}`);
    // Here you can call API for sending reset email
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isLogin ? "Login" : "Sign Up"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {!useOtp && (
            <div className="relative">
              <label className="block text-gray-700 mb-1">Password</label>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                className="absolute right-2 top-9 text-gray-400"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          )}

          {useOtp && (
            <div>
              <label className="block text-gray-700 mb-1">OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            {useOtp ? "Login with OTP" : isLogin ? "Login" : "Sign Up"}
          </button>
        </form>

        {/* Forgot Password */}
        {isLogin && !useOtp && (
          <div className="text-right mt-2">
            <button
              onClick={handleForgotPassword}
              className="text-blue-600 hover:underline text-sm"
            >
              Forgot Password?
            </button>
          </div>
        )}

        <div className="mt-4 text-center text-gray-600 space-y-2">
          {isLogin && (
            <button
              onClick={() => setUseOtp(!useOtp)}
              className="text-blue-600 font-semibold hover:underline block"
            >
              {useOtp ? "Login with Password" : "Login via OTP"}
            </button>
          )}
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-600 font-semibold hover:underline"
            >
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
