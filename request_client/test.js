const createRestaurant = async (restaurantData) => {
  const API_URL = "http://localhost:3000/api/restaurants";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Pass your Admin JWT token for authorization
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(restaurantData),
    });

    const result = await response.json();

    if (!response.ok) {
      // Handles Zod validation errors or server errors
      console.error("Validation Errors:", result);
      throw new Error(result.message || "Failed to create restaurant");
    }

    console.log("Success! Restaurant Created:", result.data);
    return result.data;
  } catch (error) {
    console.error("Network or Server Error:", error.message);
  }
};

// --- Example Usage with your Schema Data ---
const myNewRestaurant = {
  name: "Mama's Italian",
  slug: "mamas-italian-faisalabad",
  description: "Authentic wood-fired pizzas and homemade pasta.",
  coverImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
  logo: "https://example.com/logo.png",
  location: {
    type: "Point",
    coordinates: [73.07, 31.41], // [Longitude, Latitude]
    formattedAddress: "123 Main St, Faisalabad",
    city: "Faisalabad",
  },
  cuisine: ["Italian", "Healthy"],
  rating: 4.8,
  averageDeliveryTime: 25,
  priceRange: "$$",
  openingHours: [
    { day: "Mon", open: "10:00", close: "22:00", isClosed: false },
    { day: "Tue", open: "10:00", close: "22:00", isClosed: false },
  ],
  isActive: true,
  owner: "65a6b5c4d3e2f1a0b9c8d7e6" // Example MongoDB ObjectId
};

// Call the function
// createRestaurant(myNewRestaurant, "your_jwt_token_here");

createRestaurant(myNewRestaurant)