import { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export default function LoanForm({ onSchedule }) {
  const [form, setForm] = useState({
    principal: "1000000",
    interestRate: "6.5",
    emiMonths: "60",
    startDate: "",
  });
  const [error, setError] = useState("");
  const [emiData, setEmiData] = useState({
    emi: 0,
    totalInterest: 0,
    totalPayment: 0,
  });

  const [editingField, setEditingField] = useState(null);

  // Calculate EMI whenever form values change
  useEffect(() => {
    if (form.principal && form.interestRate && form.emiMonths) {
      const P = Number.parseFloat(form.principal);
      const r = Number.parseFloat(form.interestRate) / 12 / 100;
      const n = Number.parseInt(form.emiMonths);

      if (P > 0 && r > 0 && n > 0) {
        const EMI = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalPayment = EMI * n;
        const totalInterest = totalPayment - P;

        setEmiData({
          emi: Math.round(EMI),
          totalInterest: Math.round(totalInterest),
          totalPayment: Math.round(totalPayment),
        });
      }
    }
  }, [form.principal, form.interestRate, form.emiMonths]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSliderChange = (name, value) => {
    setForm({ ...form, [name]: value.toString() });
  };

  const handleDirectEdit = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleInputBlur = (field) => {
    setEditingField(null);
  };

  const handleInputKeyPress = (field, e) => {
    if (e.key === "Enter") {
      setEditingField(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.principal ||
      !form.interestRate ||
      !form.emiMonths ||
      !form.startDate
    ) {
      setError("All fields are required");
      return;
    }
    if (Number(form.principal) <= 0 || Number(form.emiMonths) <= 0) {
      setError("Principal and EMI months must be positive");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/loan", form);

      if (res.data && res.data.success) {
        alert(res.data.message);
        onSchedule({
          schedule: res.data.schedule,
          fixedEmi: res.data.fixedEmi,
          totalInterest: res.data.totalInterest,
          totalPayment: res.data.totalPayment,
          id: res.data.id,
        });

        setForm({
          principal: "",
          interestRate: "",
          emiMonths: "",
          startDate: "",
        });
      } else if (res.data && res.data.error) {
        setError(res.data.error);
      } else {
        setError("Unknown server response");
      }
    } catch (err) {
      console.error(err);
      setError("Server error");
    }
  };

  const handleShowTable = () => {
    setError("");
    onSchedule({
      schedule: [],
      fixedEmi: 0,
      totalInterest: 0,
      totalPayment: 0,
      id: Date.now(),
    });
  };

  // Data for pie chart
  const pieData = [
    {
      name: "Principal amount",
      value: Number.parseInt(form.principal) || 0,
      color: "#4F46E5",
    },
    { name: "Interest amount", value: emiData.totalInterest, color: "#E5E7EB" },
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat("en-IN").format(num);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          EMI Calculator
        </h1>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left side - Form */}
            <div className="space-y-8">
              {/* Loan Amount */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-lg font-medium text-gray-700">
                    Loan amount
                  </label>
                  <div className="bg-green-50 px-4 py-2 rounded-lg">
                    {editingField === "principal" ? (
                      <input
                        type="number"
                        value={form.principal}
                        onChange={(e) =>
                          handleDirectEdit("principal", e.target.value)
                        }
                        onBlur={() => handleInputBlur("principal")}
                        onKeyPress={(e) => handleInputKeyPress("principal", e)}
                        className="bg-transparent text-green-600 font-semibold w-32 text-center border-none outline-none"
                        autoFocus
                      />
                    ) : (
                      <span
                        className="text-green-600 font-semibold cursor-pointer hover:bg-green-100 px-2 py-1 rounded"
                        onClick={() => setEditingField("principal")}
                      >
                        ₹ {formatNumber(form.principal)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="range"
                    min="100000"
                    max="10000000"
                    step="50000"
                    value={form.principal}
                    onChange={(e) =>
                      handleSliderChange("principal", e.target.value)
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-green"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>₹1L</span>
                    <span>₹1Cr</span>
                  </div>
                </div>
              </div>

              {/* Interest Rate */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-lg font-medium text-gray-700">
                    Rate of interest (p.a)
                  </label>
                  <div className="bg-green-50 px-4 py-2 rounded-lg">
                    {editingField === "interestRate" ? (
                      <input
                        type="number"
                        step="0.1"
                        value={form.interestRate}
                        onChange={(e) =>
                          handleDirectEdit("interestRate", e.target.value)
                        }
                        onBlur={() => handleInputBlur("interestRate")}
                        onKeyPress={(e) =>
                          handleInputKeyPress("interestRate", e)
                        }
                        className="bg-transparent text-green-600 font-semibold w-20 text-center border-none outline-none"
                        autoFocus
                      />
                    ) : (
                      <span
                        className="text-green-600 font-semibold cursor-pointer hover:bg-green-100 px-2 py-1 rounded"
                        onClick={() => setEditingField("interestRate")}
                      >
                        {form.interestRate}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="range"
                    min="1"
                    max="20"
                    step="0.1"
                    value={form.interestRate}
                    onChange={(e) =>
                      handleSliderChange("interestRate", e.target.value)
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-green"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>1%</span>
                    <span>20%</span>
                  </div>
                </div>
              </div>

              {/* Loan Tenure */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-lg font-medium text-gray-700">
                    Number of EMI (months)
                  </label>
                  <div className="bg-green-50 px-4 py-2 rounded-lg">
                    {editingField === "emiMonths" ? (
                      <input
                        type="number"
                        value={form.emiMonths}
                        onChange={(e) =>
                          handleDirectEdit("emiMonths", e.target.value)
                        }
                        onBlur={() => handleInputBlur("emiMonths")}
                        onKeyPress={(e) => handleInputKeyPress("emiMonths", e)}
                        className="bg-transparent text-green-600 font-semibold w-20 text-center border-none outline-none"
                        min="1"
                        max="360"
                        autoFocus
                      />
                    ) : (
                      <span
                        className="text-green-600 font-semibold cursor-pointer hover:bg-green-100 px-2 py-1 rounded"
                        onClick={() => setEditingField("emiMonths")}
                      >
                        {form.emiMonths}
                      </span>
                    )}
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="range"
                    min="1"
                    max="360"
                    step="1"
                    value={form.emiMonths}
                    onChange={(e) =>
                      handleSliderChange("emiMonths", e.target.value)
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-green"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>1</span>
                    <span>360</span>
                  </div>
                </div>
              </div>

              {/* Start Date */}
              <div className="space-y-4">
                <label className="text-lg font-medium text-gray-700">
                  Start Date
                </label>
                <input
                  name="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Submit
                </button>
                <button
                  onClick={handleShowTable}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Show Form
                </button>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}
            </div>

            {/* Right side - Pie Chart */}
            <div className="flex flex-col justify-center">
              <div className="bg-gray-50 rounded-2xl p-8">
                {/* Principal and Interest Amount Display */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                      <span className="text-sm text-gray-600">
                        Principal amount
                      </span>
                    </div>
                    <div className="text-lg font-semibold text-blue-600">
                      {formatCurrency(Number.parseInt(form.principal) || 0)}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-200">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      <span className="text-sm text-gray-600">
                        Interest amount
                      </span>
                    </div>
                    <div className="text-lg font-semibold text-gray-600">
                      {formatCurrency(emiData.totalInterest)}
                    </div>
                  </div>
                </div>

                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .slider-green::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #10b981;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .slider-green::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #10b981;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .slider-green::-webkit-slider-track {
          background: linear-gradient(
            to right,
            #10b981 0%,
            #10b981 var(--value, 0%),
            #e5e7eb var(--value, 0%),
            #e5e7eb 100%
          );
        }
      `}</style>
    </div>
  );
}
