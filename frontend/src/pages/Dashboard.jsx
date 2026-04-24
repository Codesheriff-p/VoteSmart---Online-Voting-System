import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import Navbar from "../components/Navbar";
import {
  Vote,
  BarChart3,
  Users,
  CheckCircle,
  TrendingUp,
  Award,
} from "lucide-react";

const Dashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [stats, setStats] = useState({
    totalVotes: 0,
    totalCandidates: 0,
    leadingCandidate: null,
  });

  useEffect(() => {
    fetchCandidates();

    if (socket) {
      socket.on("voteUpdate", (data) => {
        setCandidates(data.candidates);
        calculateStats(data.candidates);
      });
    }

    return () => {
      if (socket) socket.off("voteUpdate");
    };
  }, [socket]);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/candidates");
      setCandidates(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const calculateStats = (candidatesData) => {
    const totalVotes = candidatesData.reduce((sum, c) => sum + c.votes, 0);
    const leadingCandidate = candidatesData.reduce(
      (max, c) => (c.votes > (max?.votes || 0) ? c : max),
      null,
    );
    setStats({
      totalVotes,
      totalCandidates: candidatesData.length,
      leadingCandidate,
    });
  };

  const statsCards = [
    {
      title: "Total Candidates",
      value: stats.totalCandidates,
      icon: Users,
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "Total Votes Cast",
      value: stats.totalVotes,
      icon: TrendingUp,
      color: "from-green-500 to-green-600",
    },
    {
      title: "Your Status",
      value: user?.hasVoted ? "Voted ✅" : "Not Voted",
      icon: CheckCircle,
      color: user?.hasVoted
        ? "from-green-500 to-green-600"
        : "from-yellow-500 to-yellow-600",
    },
  ];

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-4xl font-bold gradient-text">Dashboard</h2>
          <p className="text-gray-600 mt-2">Welcome back, {user?.name}!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {statsCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-xl shadow-md p-6 card-hover"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`bg-gradient-to-r ${stat.color} p-3 rounded-full`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {stats.leadingCandidate && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 mb-8 border border-yellow-200">
            <div className="flex items-center space-x-3">
              <Award className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-sm text-yellow-700 font-semibold">
                  Current Leader
                </p>
                <p className="text-xl font-bold text-gray-800">
                  {stats.leadingCandidate.name} - {stats.leadingCandidate.votes}{" "}
                  votes
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={() => navigate("/vote")}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-left"
          >
            <Vote className="w-12 h-12 mb-4" />
            <h3 className="text-2xl font-bold mb-2">Cast Your Vote</h3>
            <p className="text-blue-100">
              Make your voice heard by voting for your preferred candidate
            </p>
          </button>

          <button
            onClick={() => navigate("/results")}
            className="bg-gradient-to-r from-purple-500 to-pink-600 text-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-left"
          >
            <BarChart3 className="w-12 h-12 mb-4" />
            <h3 className="text-2xl font-bold mb-2">View Results</h3>
            <p className="text-purple-100">
              See real-time voting statistics and standings
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
