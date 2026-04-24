import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { Shield, CheckCircle, Vote } from "lucide-react";

const VotingPage = () => {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [selectedVotes, setSelectedVotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    if (user?.hasVoted) {
      toast.error("You have already voted!");
      navigate("/results");
      return;
    }
    fetchCandidates();
  }, [user]);

  useEffect(() => {
    if (socket) {
      socket.on("voteUpdate", (data) => {
        setCandidates(data.candidates);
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

      // Initialize selected votes object
      const positions = [...new Set(res.data.map((c) => c.position))];
      const initialVotes = {};
      positions.forEach((pos) => {
        initialVotes[pos] = null;
      });
      setSelectedVotes(initialVotes);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load candidates");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCandidate = (position, candidateId) => {
    setSelectedVotes((prev) => ({
      ...prev,
      [position]: candidateId,
    }));
  };

  const handleSubmitVotes = async () => {
    // Check if all positions have been voted for
    const positions = Object.keys(selectedVotes);
    const missingPositions = positions.filter((pos) => !selectedVotes[pos]);

    if (missingPositions.length > 0) {
      toast.error(`Please vote for: ${missingPositions.join(", ")}`);
      return;
    }

    // Prepare votes array
    const votes = Object.entries(selectedVotes).map(
      ([position, candidateId]) => ({
        position,
        candidateId,
      }),
    );

    setVoting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/votes/cast-multiple",
        { votes },
        { headers: { "x-auth-token": token } },
      );

      toast.success(`🎉 ${res.data.votesCast} votes cast successfully!`);
      setTimeout(() => {
        navigate("/results");
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to cast votes");
      if (
        err.response?.data?.msg ===
        "You have already voted for one or more positions"
      ) {
        setTimeout(() => navigate("/results"), 1500);
      }
    } finally {
      setVoting(false);
    }
  };

  const groupedCandidates = candidates.reduce((groups, candidate) => {
    if (!groups[candidate.position]) {
      groups[candidate.position] = [];
    }
    groups[candidate.position].push(candidate);
    return groups;
  }, {});

  const positions = Object.keys(groupedCandidates);
  const allVotesSelected =
    positions.length > 0 && positions.every((pos) => selectedVotes[pos]);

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
          <h2 className="text-4xl font-bold gradient-text">Cast Your Votes</h2>
          <p className="text-gray-600 mt-2">
            Select one candidate for each position
          </p>
          <div className="mt-2 text-sm text-blue-600">
            {positions.filter((pos) => !selectedVotes[pos]).length} positions
            remaining
          </div>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-8 rounded">
          <div className="flex items-center">
            <Shield className="w-5 h-5 text-blue-600 mr-2" />
            <p className="text-sm text-blue-700">
              You can vote for one candidate in each position. Your votes are
              secure and anonymous.
            </p>
          </div>
        </div>

        {positions.map((position) => (
          <div key={position} className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-gray-800">{position}</h3>
              {selectedVotes[position] && (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm flex items-center">
                  <CheckCircle size={16} className="mr-1" />
                  Selected
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groupedCandidates[position].map((candidate) => (
                <div
                  key={candidate._id}
                  onClick={() => handleSelectCandidate(position, candidate._id)}
                  className={`bg-white rounded-xl shadow-md overflow-hidden cursor-pointer transition-all ${
                    selectedVotes[position] === candidate._id
                      ? "ring-4 ring-blue-500 shadow-xl transform scale-105"
                      : "card-hover"
                  }`}
                >
                  <div className="p-6">
                    <div className="flex items-center space-x-4">
                      <img
                        src={
                          candidate.imageUrl ||
                          `https://ui-avatars.com/api/?name=${candidate.name}&background=3b82f6&color=fff&size=64`
                        }
                        alt={candidate.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-800">
                          {candidate.name}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {candidate.department}
                        </p>
                        {candidate.manifesto && (
                          <p className="text-xs text-gray-500 mt-1 italic">
                            "{candidate.manifesto.substring(0, 50)}..."
                          </p>
                        )}
                      </div>
                      {selectedVotes[position] === candidate._id && (
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                          <CheckCircle size={14} className="text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {candidates.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No candidates available at the moment.
            </p>
          </div>
        )}

        {candidates.length > 0 && (
          <div className="sticky bottom-4 mt-8">
            <div className="bg-white rounded-xl shadow-lg p-4 flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Voting Progress</p>
                <p className="font-semibold text-gray-800">
                  {positions.filter((pos) => selectedVotes[pos]).length} of{" "}
                  {positions.length} positions selected
                </p>
              </div>
              <button
                onClick={handleSubmitVotes}
                disabled={voting || !allVotesSelected}
                className={`px-8 py-3 rounded-lg font-semibold transition flex items-center space-x-2 ${
                  voting || !allVotesSelected
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-md"
                }`}
              >
                <Vote size={18} />
                <span>
                  {voting
                    ? "Submitting..."
                    : `Submit All ${positions.length} Votes`}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VotingPage;
