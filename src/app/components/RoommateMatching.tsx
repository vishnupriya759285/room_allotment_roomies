import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Home, Filter, Users, Briefcase, MapPin, Check, X as XIcon, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Slider } from "./ui/slider";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getRoommateCandidates, sendChatMessage } from "../lib/api";

export function RoommateMatching() {
  const [showFilters, setShowFilters] = useState(true);
  const [ageRange, setAgeRange] = useState([20, 35]);
  const [roommates, setRoommates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRoommates = async () => {
      setError("");
      setStatusMessage("");
      setIsLoading(true);
      try {
        const response = await getRoommateCandidates();
        setRoommates(response.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load roommates.");
        setRoommates([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadRoommates();
  }, []);

  const normalizedRoommates = useMemo(
    () =>
      roommates.map((rm, index) => ({
        id: rm.user_id,
        name: rm.name,
        age: 20 + ((index * 3) % 10),
        gender: "Not specified",
        profession: rm.occupation || "Tenant",
        company: "-",
        location: [rm.street, rm.city].filter(Boolean).join(", ") || "Location not set",
        budget: "10000-25000",
        preferences: {
          smoking: false,
          drinking: false,
          pets: true,
          vegetarian: true,
        },
        interests: ["Clean Living", "Friendly", "Responsible"],
        verified: true,
        image: "https://images.unsplash.com/photo-1583590019912-19cdc55ec80e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400",
        bio: `${rm.occupation || "Tenant"} looking for a compatible roommate.`,
        matchScore: 80 + (index % 20),
      })),
    [roommates]
  );

  const handleConnect = async (roommate: any) => {
    setError("");
    setStatusMessage("");

    try {
      await sendChatMessage({
        receiver_id: roommate.id,
        msg_content: `Hi ${roommate.name}, I'd like to connect as a roommate.`,
      });
      setStatusMessage(`Connection request sent to ${roommate.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to connect right now.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6]" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Home className="w-8 h-8 text-[#2563EB]" />
              <span className="text-2xl font-semibold text-gray-900">RoomMate</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/tenant/dashboard">
                <Button variant="outline" className="rounded-xl">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Perfect Roommate</h1>
          <p className="text-gray-600">Match with compatible roommates based on lifestyle preferences</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filter Panel */}
          {showFilters && (
            <aside className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden p-1 hover:bg-gray-100 rounded"
                  >
                    <XIcon className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Location */}
                  <div>
                    <Label className="mb-3 block">Preferred Location</Label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Cities</SelectItem>
                        <SelectItem value="mumbai">Mumbai</SelectItem>
                        <SelectItem value="bangalore">Bangalore</SelectItem>
                        <SelectItem value="delhi">Delhi</SelectItem>
                        <SelectItem value="pune">Pune</SelectItem>
                        <SelectItem value="hyderabad">Hyderabad</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Gender */}
                  <div>
                    <Label className="mb-3 block">Gender Preference</Label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Age Range */}
                  <div>
                    <Label className="mb-3 block">Age Range</Label>
                    <div className="space-y-4">
                      <Slider
                        value={ageRange}
                        onValueChange={setAgeRange}
                        min={18}
                        max={50}
                        step={1}
                        className="w-full"
                      />
                      <div className="flex items-center justify-between text-sm text-gray-700">
                        <span>{ageRange[0]} years</span>
                        <span>{ageRange[1]} years</span>
                      </div>
                    </div>
                  </div>

                  {/* Profession */}
                  <div>
                    <Label className="mb-3 block">Profession</Label>
                    <Select>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select profession" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="working">Working Professional</SelectItem>
                        <SelectItem value="business">Business Owner</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Lifestyle Preferences */}
                  <div>
                    <Label className="mb-3 block">Lifestyle Preferences</Label>
                    <div className="space-y-3">
                      <label className="flex items-center gap-2">
                        <Checkbox className="rounded" />
                        <span className="text-sm text-gray-700">Non-Smoker</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <Checkbox className="rounded" />
                        <span className="text-sm text-gray-700">Non-Drinker</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <Checkbox className="rounded" />
                        <span className="text-sm text-gray-700">Vegetarian</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <Checkbox className="rounded" />
                        <span className="text-sm text-gray-700">Pet Friendly</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <Checkbox className="rounded" />
                        <span className="text-sm text-gray-700">Early Sleeper</span>
                      </label>
                    </div>
                  </div>

                  <div className="pt-4 space-y-2">
                    <Button className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">
                      Apply Filters
                    </Button>
                    <Button variant="outline" className="w-full rounded-xl">
                      Reset All
                    </Button>
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Roommate Cards */}
          <div className={showFilters ? "lg:col-span-3" : "lg:col-span-4"}>
            {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
            {statusMessage && <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{statusMessage}</div>}
            {isLoading && <div className="mb-4 text-sm text-gray-600">Loading roommate suggestions...</div>}

            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-gray-600">{normalizedRoommates.length} potential matches found</p>
              </div>
              <div className="flex gap-2">
                {!showFilters && (
                  <Button
                    variant="outline"
                    onClick={() => setShowFilters(true)}
                    className="rounded-xl"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Show Filters
                  </Button>
                )}
                <Select defaultValue="match">
                  <SelectTrigger className="w-48 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="match">Best Match</SelectItem>
                    <SelectItem value="age">Age</SelectItem>
                    <SelectItem value="recent">Recently Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {normalizedRoommates.map((roommate) => (
                <div key={roommate.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition">
                  <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start gap-4 mb-4">
                      <div className="relative">
                        <div className="w-20 h-20 rounded-full overflow-hidden">
                          <ImageWithFallback
                            src={roommate.image}
                            alt={roommate.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {roommate.verified && (
                          <div className="absolute bottom-0 right-0 w-6 h-6 bg-[#10B981] rounded-full flex items-center justify-center border-2 border-white">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-bold text-gray-900">{roommate.name}</h3>
                          <div className="bg-[#10B981] text-white px-3 py-1 rounded-full text-sm font-semibold">
                            {roommate.matchScore}% Match
                          </div>
                        </div>
                        <p className="text-gray-600">{roommate.age} years • {roommate.gender}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Briefcase className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{roommate.profession}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{roommate.location}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-gray-700 text-sm mb-4">{roommate.bio}</p>

                    {/* Budget */}
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                      <div className="text-xs text-gray-600 mb-1">Budget Range</div>
                      <div className="font-semibold text-[#2563EB]">₹{roommate.budget}/month</div>
                    </div>

                    {/* Preferences */}
                    <div className="mb-4">
                      <div className="text-sm font-semibold text-gray-900 mb-3">Preferences</div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className={`flex items-center gap-2 text-sm ${
                          roommate.preferences.smoking ? "text-red-600" : "text-green-600"
                        }`}>
                          {roommate.preferences.smoking ? (
                            <XIcon className="w-4 h-4" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                          <span>{roommate.preferences.smoking ? "Smoker" : "Non-Smoker"}</span>
                        </div>
                        <div className={`flex items-center gap-2 text-sm ${
                          roommate.preferences.drinking ? "text-orange-600" : "text-green-600"
                        }`}>
                          {roommate.preferences.drinking ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                          <span>{roommate.preferences.drinking ? "Social Drinker" : "Non-Drinker"}</span>
                        </div>
                        <div className={`flex items-center gap-2 text-sm ${
                          roommate.preferences.pets ? "text-green-600" : "text-gray-500"
                        }`}>
                          <Check className="w-4 h-4" />
                          <span>{roommate.preferences.pets ? "Pet Friendly" : "No Pets"}</span>
                        </div>
                        <div className={`flex items-center gap-2 text-sm ${
                          roommate.preferences.vegetarian ? "text-green-600" : "text-gray-500"
                        }`}>
                          <Check className="w-4 h-4" />
                          <span>{roommate.preferences.vegetarian ? "Vegetarian" : "Non-Veg"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Interests */}
                    <div className="mb-4">
                      <div className="text-sm font-semibold text-gray-900 mb-2">Interests</div>
                      <div className="flex flex-wrap gap-2">
                        {roommate.interests.map((interest) => (
                          <span key={interest} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                      <Button onClick={() => handleConnect(roommate)} className="flex-1 bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl">
                        <Users className="w-4 h-4 mr-2" />
                        Connect
                      </Button>
                      <Button onClick={() => handleConnect(roommate)} variant="outline" className="flex-1 rounded-xl">
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Message
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
