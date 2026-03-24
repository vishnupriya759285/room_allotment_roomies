import { useState } from "react";
import { Link, useParams } from "react-router";
import { Home, MapPin, IndianRupee, Calendar, User, Wifi, Car, Wind, Dumbbell, Shield, Heart, Share2, ChevronLeft, ChevronRight, Check, X as XIcon } from "lucide-react";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function RoomDetails() {
  const { id } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  const room = {
    id: id || "1",
    title: "Spacious 2BHK Apartment in Andheri West",
    location: "Andheri West, Mumbai, Maharashtra",
    price: 25000,
    type: "2BHK Apartment",
    available: "Immediate",
    deposit: 50000,
    description: "Beautiful and spacious 2BHK apartment located in the heart of Andheri West. Perfect for small families or working professionals. Close to metro station, shopping malls, and all essential amenities. The apartment is well-ventilated with ample natural light.",
    images: [
      "https://images.unsplash.com/photo-1663756915301-2ba688e078cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvciUyMGxpdmluZyUyMHJvb218ZW58MXx8fHwxNzczODM3NjMxfDA&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1668089677938-b52086753f77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBiZWRyb29tJTIwaW50ZXJpb3J8ZW58MXx8fHwxNzczODIzNTA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1643034738686-d69e7bc047e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBraXRjaGVuJTIwaW50ZXJpb3J8ZW58MXx8fHwxNzczODA3Nzg1fDA&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1595515106705-257fa2d62381?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBiYXRocm9vbSUyMGludGVyaW9yfGVufDF8fHx8MTc3MzgxNjM2M3ww&ixlib=rb-4.1.0&q=80&w=1080",
    ],
    amenities: [
      { name: "High-Speed WiFi", icon: Wifi, available: true },
      { name: "Covered Parking", icon: Car, available: true },
      { name: "Air Conditioning", icon: Wind, available: true },
      { name: "Gym Access", icon: Dumbbell, available: false },
      { name: "24/7 Security", icon: Shield, available: true },
    ],
    details: {
      area: "1200 sq ft",
      furnished: "Semi-Furnished",
      floor: "5th Floor",
      facing: "East",
      ageOfProperty: "5 years",
    },
    owner: {
      name: "Suresh Patel",
      phone: "+91 98765 43210",
      verified: true,
    },
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % room.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + room.images.length) % room.images.length);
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
              <Link to="/rooms">
                <Button variant="outline" className="rounded-xl">Back to Listings</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="relative h-96 bg-gray-200">
                <ImageWithFallback
                  src={room.images[currentImageIndex]}
                  alt={room.title}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-900" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition"
                >
                  <ChevronRight className="w-6 h-6 text-gray-900" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {room.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-2 h-2 rounded-full transition ${
                        index === currentImageIndex ? "bg-white w-6" : "bg-white bg-opacity-50"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 p-4">
                {room.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`h-20 rounded-lg overflow-hidden border-2 transition ${
                      index === currentImageIndex ? "border-[#2563EB]" : "border-transparent"
                    }`}
                  >
                    <ImageWithFallback
                      src={image}
                      alt={`View ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{room.title}</h1>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>{room.location}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsSaved(!isSaved)}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition ${
                      isSaved
                        ? "bg-red-100 text-red-600"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <Heart className={`w-6 h-6 ${isSaved ? "fill-current" : ""}`} />
                  </button>
                  <button className="w-12 h-12 bg-gray-100 text-gray-600 rounded-xl flex items-center justify-center hover:bg-gray-200 transition">
                    <Share2 className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 py-4 border-y border-gray-200">
                <div className="flex items-center text-[#2563EB]">
                  <IndianRupee className="w-7 h-7" />
                  <span className="text-3xl font-bold">{room.price.toLocaleString()}</span>
                  <span className="text-gray-500 ml-2">/month</span>
                </div>
                <div className="h-8 w-px bg-gray-300" />
                <div>
                  <div className="text-sm text-gray-600">Security Deposit</div>
                  <div className="flex items-center text-gray-900 font-semibold">
                    <IndianRupee className="w-4 h-4" />
                    <span>{room.deposit.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 py-6">
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-gray-900">{room.details.area}</div>
                  <div className="text-sm text-gray-600">Built-up Area</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-gray-900">{room.type}</div>
                  <div className="text-sm text-gray-600">Property Type</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-[#10B981]">{room.available}</div>
                  <div className="text-sm text-gray-600">Available From</div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-700 leading-relaxed">{room.description}</p>
              </div>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Amenities & Features</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {room.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 ${
                      amenity.available
                        ? "border-green-200 bg-green-50"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        amenity.available ? "bg-green-100" : "bg-gray-200"
                      }`}
                    >
                      <amenity.icon
                        className={`w-5 h-5 ${
                          amenity.available ? "text-green-600" : "text-gray-400"
                        }`}
                      />
                    </div>
                    <span
                      className={`font-medium ${
                        amenity.available ? "text-gray-900" : "text-gray-500"
                      }`}
                    >
                      {amenity.name}
                    </span>
                    {amenity.available ? (
                      <Check className="w-5 h-5 text-green-600 ml-auto" />
                    ) : (
                      <XIcon className="w-5 h-5 text-gray-400 ml-auto" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Property Details</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {Object.entries(room.details).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, " $1")}</span>
                    <span className="font-semibold text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              {/* Owner Info */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#2563EB] to-[#1e40af] rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {room.owner.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 flex items-center gap-2">
                      {room.owner.name}
                      {room.owner.verified && (
                        <div className="w-5 h-5 bg-[#10B981] rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">Property Owner</div>
                  </div>
                </div>
                <a
                  href={`tel:${room.owner.phone}`}
                  className="text-[#2563EB] hover:underline font-medium"
                >
                  {room.owner.phone}
                </a>
              </div>

              {/* Booking Actions */}
              <div className="space-y-3 mb-6">
                <Button className="w-full bg-[#10B981] hover:bg-[#059669] rounded-xl py-6 text-lg">
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Visit
                </Button>
                <Button className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] rounded-xl py-6 text-lg">
                  Book Now
                </Button>
                <Button variant="outline" className="w-full rounded-xl py-6 text-lg">
                  <User className="w-5 h-5 mr-2" />
                  Contact Owner
                </Button>
              </div>

              {/* Additional Info */}
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#10B981]" />
                  <span>Verified property listing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#10B981]" />
                  <span>Instant booking available</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#10B981]" />
                  <span>No hidden charges</span>
                </div>
              </div>

              {/* Help */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600 text-center">
                  Need help? Contact our support team
                </div>
                <Button variant="outline" className="w-full mt-3 rounded-xl">
                  Get Help
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
