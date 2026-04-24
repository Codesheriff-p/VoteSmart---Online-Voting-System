import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import Navbar from "../components/Navbar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { Trophy, Users, TrendingUp } from "lucide-react";

const COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#84CC16",
];

const ResultsPage = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const [candidates, setCandidates] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidates();

    if (socket) {
      socket.on("voteUpdate", (data) => {
        setCandidates(data.candidates);
        setTotalVotes(data.totalVotes);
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
      const total = res.data.reduce((sum, c) => sum + c.votes, 0);
      setTotalVotes(total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const chartData = candidates.map((c) => ({
    name: c.name.split(" ")[0],
    votes: c.votes,
    fullName: c.name,
    position: c.position,
  }));

  const pieData = candidates.map((c) => ({
    name: c.name.split(" ")[0],
    value: c.votes,
  }));

  const winners = candidates.reduce((acc, candidate) => {
    if (
      !acc[candidate.position] ||
      candidate.votes > acc[candidate.position].votes
    ) {
      acc[candidate.position] = candidate;
    }
    return acc;
  }, {});

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-4xl font-bold gradient-text">Election Results</h2>
          <p className="text-gray-600 mt-2">
            Real-time voting statistics and standings
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <Users className="w-8 h-8 mb-2" />
            <p className="text-sm opacity-90">Total Candidates</p>
            <p className="text-3xl font-bold">{candidates.length}</p>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <TrendingUp className="w-8 h-8 mb-2" />
            <p className="text-sm opacity-90">Total Votes Cast</p>
            <p className="text-3xl font-bold">{totalVotes}</p>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <Trophy className="w-8 h-8 mb-2" />
            <p className="text-sm opacity-90">Voter Turnout</p>
            <p className="text-3xl font-bold">
              {totalVotes > 0
                ? Math.round((totalVotes / (candidates.length * 10)) * 100)
                : 0}
              %
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Vote Distribution
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="votes" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Vote Share</h3>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            🏆 Current Winners by Position
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(winners).map(([position, candidate]) => (
              <div
                key={position}
                className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 border border-yellow-200"
              >
                <p className="text-sm text-yellow-700 font-semibold">
                  {position}
                </p>
                <p className="text-lg font-bold text-gray-800">
                  {candidate.name}
                </p>
                <p className="text-sm text-gray-600">{candidate.department}</p>
                <p className="text-2xl font-bold text-green-600 mt-2">
                  {candidate.votes} votes
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Detailed Results
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
                    Candidate
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
                    Department
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
                    Position
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
                    Votes
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
                    Percentage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {candidates.map((candidate, index) => (
                  <tr key={candidate._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-3">
                        <img
                          src={
                            candidate.imageUrl ||
                            `https://ui-avatars.com/api/?name=${candidate.name}&background=3b82f6&color=fff`
                          }
                          alt={candidate.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <span className="font-medium text-gray-800">
                          {candidate.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {candidate.department}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {candidate.position}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      {candidate.votes}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 rounded-full h-2"
                            style={{
                              width: `${totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">
                          {totalVotes > 0
                            ? ((candidate.votes / totalVotes) * 100).toFixed(1)
                            : 0}
                          %
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {user?.hasVoted && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <p className="text-green-700">
              ✓ Thank you for participating in the election!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
