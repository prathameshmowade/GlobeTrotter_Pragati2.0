// ============================================
// GlobeTrotter — Activity Seed Data
// Activities mapped to cities by city name
// ============================================

export interface ActivitySeed {
  city_name: string;
  name: string;
  description: string;
  category: string;
  duration_hours: number;
  avg_cost: number;
  image_url: string;
  rating: number;
}

export const ACTIVITIES_SEED: ActivitySeed[] = [
  // Paris
  { city_name: 'Paris', name: 'Eiffel Tower Visit', description: 'Ascend the iconic iron lattice tower for panoramic views of Paris.', category: 'sightseeing', duration_hours: 2.5, avg_cost: 25, image_url: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce65f4?w=600&q=80', rating: 4.7 },
  { city_name: 'Paris', name: 'Louvre Museum', description: 'Explore the world\'s largest art museum, home to the Mona Lisa.', category: 'culture', duration_hours: 4, avg_cost: 17, image_url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=600&q=80', rating: 4.8 },
  { city_name: 'Paris', name: 'Seine River Cruise', description: 'Glide past illuminated landmarks on an evening river cruise.', category: 'sightseeing', duration_hours: 1.5, avg_cost: 15, image_url: 'https://images.unsplash.com/photo-1478391679764-b2d8b3cd1e94?w=600&q=80', rating: 4.5 },
  { city_name: 'Paris', name: 'French Pastry Workshop', description: 'Learn to make croissants and macarons with a Parisian chef.', category: 'food', duration_hours: 3, avg_cost: 85, image_url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80', rating: 4.9 },

  // Tokyo
  { city_name: 'Tokyo', name: 'Senso-ji Temple', description: 'Visit Tokyo\'s oldest Buddhist temple in historic Asakusa district.', category: 'culture', duration_hours: 1.5, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=600&q=80', rating: 4.6 },
  { city_name: 'Tokyo', name: 'Tsukiji Outer Market Tour', description: 'Sample the freshest sushi and street food at the famous market.', category: 'food', duration_hours: 2, avg_cost: 40, image_url: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=600&q=80', rating: 4.7 },
  { city_name: 'Tokyo', name: 'Shibuya Crossing Experience', description: 'Cross the world\'s busiest intersection and explore Shibuya nightlife.', category: 'nightlife', duration_hours: 2, avg_cost: 30, image_url: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=600&q=80', rating: 4.5 },
  { city_name: 'Tokyo', name: 'Mount Fuji Day Trip', description: 'Full-day excursion to Japan\'s iconic volcanic peak with lake views.', category: 'nature', duration_hours: 10, avg_cost: 80, image_url: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=600&q=80', rating: 4.9 },

  // New York City
  { city_name: 'New York City', name: 'Statue of Liberty & Ellis Island', description: 'Ferry to Lady Liberty and the immigration museum.', category: 'sightseeing', duration_hours: 4, avg_cost: 24, image_url: 'https://images.unsplash.com/photo-1503174971373-b1f69850bded?w=600&q=80', rating: 4.6 },
  { city_name: 'New York City', name: 'Broadway Show', description: 'Catch a world-class performance in the Theater District.', category: 'culture', duration_hours: 3, avg_cost: 120, image_url: 'https://images.unsplash.com/photo-1520872024865-3ff2805d8bb3?w=600&q=80', rating: 4.8 },
  { city_name: 'New York City', name: 'Central Park Walk', description: 'Stroll through 843 acres of green space in the heart of Manhattan.', category: 'nature', duration_hours: 2, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=600&q=80', rating: 4.7 },
  { city_name: 'New York City', name: 'Chelsea Market Food Tour', description: 'Taste artisanal foods in a historic factory turned food hall.', category: 'food', duration_hours: 2.5, avg_cost: 50, image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80', rating: 4.5 },

  // Bali
  { city_name: 'Bali', name: 'Ubud Rice Terraces', description: 'Walk through the stunning Tegallalang terraced rice paddies.', category: 'nature', duration_hours: 3, avg_cost: 10, image_url: 'https://images.unsplash.com/photo-1531592937781-2a5c3c671f91?w=600&q=80', rating: 4.7 },
  { city_name: 'Bali', name: 'Uluwatu Temple Sunset', description: 'Watch a Kecak fire dance at a clifftop temple at sunset.', category: 'culture', duration_hours: 3, avg_cost: 15, image_url: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=600&q=80', rating: 4.8 },
  { city_name: 'Bali', name: 'Surfing Lesson Kuta Beach', description: 'Learn to surf on Bali\'s most famous beach with local instructors.', category: 'adventure', duration_hours: 2, avg_cost: 25, image_url: 'https://images.unsplash.com/photo-1502933691298-84fc14542831?w=600&q=80', rating: 4.4 },
  { city_name: 'Bali', name: 'Balinese Spa Experience', description: 'Indulge in a traditional flower bath and massage.', category: 'relaxation', duration_hours: 2, avg_cost: 30, image_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80', rating: 4.9 },

  // London
  { city_name: 'London', name: 'Tower of London', description: 'Explore nearly 1,000 years of history and the Crown Jewels.', category: 'sightseeing', duration_hours: 3, avg_cost: 30, image_url: 'https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?w=600&q=80', rating: 4.6 },
  { city_name: 'London', name: 'West End Theatre', description: 'See a legendary musical or play in London\'s theatre district.', category: 'culture', duration_hours: 3, avg_cost: 65, image_url: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=600&q=80', rating: 4.8 },
  { city_name: 'London', name: 'Borough Market Food Walk', description: 'Sample artisanal British and global cuisine at London\'s oldest market.', category: 'food', duration_hours: 2, avg_cost: 25, image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80', rating: 4.5 },
  { city_name: 'London', name: 'Hyde Park & Kensington', description: 'Relax in London\'s royal parks and visit Kensington Palace.', category: 'nature', duration_hours: 2.5, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80', rating: 4.4 },

  // Rome
  { city_name: 'Rome', name: 'Colosseum Tour', description: 'Step inside the ancient amphitheater where gladiators once battled.', category: 'sightseeing', duration_hours: 2.5, avg_cost: 18, image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80', rating: 4.8 },
  { city_name: 'Rome', name: 'Vatican Museums & Sistine Chapel', description: 'Gaze at Michelangelo\'s ceiling and centuries of papal art collection.', category: 'culture', duration_hours: 4, avg_cost: 20, image_url: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=600&q=80', rating: 4.9 },
  { city_name: 'Rome', name: 'Trastevere Food Tour', description: 'Eat your way through Rome\'s most charming neighborhood.', category: 'food', duration_hours: 3, avg_cost: 60, image_url: 'https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=600&q=80', rating: 4.7 },
  { city_name: 'Rome', name: 'Trevi Fountain & Spanish Steps', description: 'Toss a coin, make a wish, and climb the famous staircase.', category: 'sightseeing', duration_hours: 1.5, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1525874684015-58379d421a52?w=600&q=80', rating: 4.5 },

  // Barcelona
  { city_name: 'Barcelona', name: 'Sagrada Familia', description: 'Gaudí\'s breathtaking unfinished basilica — a masterpiece of architecture.', category: 'sightseeing', duration_hours: 2, avg_cost: 26, image_url: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&q=80', rating: 4.9 },
  { city_name: 'Barcelona', name: 'La Boqueria Market', description: 'Browse vibrant stalls of fresh produce, tapas, and smoothies on La Rambla.', category: 'food', duration_hours: 1.5, avg_cost: 20, image_url: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&q=80', rating: 4.6 },
  { city_name: 'Barcelona', name: 'Park Güell', description: 'Explore Gaudí\'s whimsical park with mosaic benches and city views.', category: 'nature', duration_hours: 2, avg_cost: 10, image_url: 'https://images.unsplash.com/photo-1564221710304-0b37c8b4c4b5?w=600&q=80', rating: 4.7 },
  { city_name: 'Barcelona', name: 'Barceloneta Beach', description: 'Soak up the sun and enjoy chiringuitos on the Mediterranean.', category: 'relaxation', duration_hours: 3, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1573455494060-c5595004d6f0?w=600&q=80', rating: 4.3 },

  // Dubai
  { city_name: 'Dubai', name: 'Burj Khalifa Observation', description: 'View the city from the world\'s tallest building at 148th floor.', category: 'sightseeing', duration_hours: 1.5, avg_cost: 50, image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80', rating: 4.7 },
  { city_name: 'Dubai', name: 'Desert Safari', description: 'Dune bashing, camel riding, and a BBQ dinner under the stars.', category: 'adventure', duration_hours: 6, avg_cost: 60, image_url: 'https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?w=600&q=80', rating: 4.8 },
  { city_name: 'Dubai', name: 'Dubai Mall & Aquarium', description: 'Shop in the world\'s largest mall and walk through an underwater tunnel.', category: 'shopping', duration_hours: 4, avg_cost: 35, image_url: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=600&q=80', rating: 4.5 },
  { city_name: 'Dubai', name: 'Gold & Spice Souk', description: 'Haggle for gold jewelry and aromatic spices in traditional markets.', category: 'shopping', duration_hours: 2, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1562396015-a11e0e3e4897?w=600&q=80', rating: 4.3 },

  // Bangkok
  { city_name: 'Bangkok', name: 'Grand Palace & Wat Phra Kaew', description: 'Thailand\'s most sacred temple and the former royal residence.', category: 'culture', duration_hours: 3, avg_cost: 15, image_url: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=600&q=80', rating: 4.7 },
  { city_name: 'Bangkok', name: 'Street Food Tour Chinatown', description: 'Taste pad thai, mango sticky rice, and exotic street eats in Yaowarat.', category: 'food', duration_hours: 3, avg_cost: 15, image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80', rating: 4.8 },
  { city_name: 'Bangkok', name: 'Floating Market Day Trip', description: 'Cruise through colorful canal markets south of the city.', category: 'sightseeing', duration_hours: 5, avg_cost: 25, image_url: 'https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?w=600&q=80', rating: 4.4 },
  { city_name: 'Bangkok', name: 'Thai Massage & Spa', description: 'Authentic Thai massage at a luxurious Bangkok spa.', category: 'relaxation', duration_hours: 2, avg_cost: 20, image_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80', rating: 4.6 },

  // Cape Town
  { city_name: 'Cape Town', name: 'Table Mountain Cable Car', description: 'Ride to the summit for 360° views of the city and coastline.', category: 'nature', duration_hours: 3, avg_cost: 20, image_url: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&q=80', rating: 4.8 },
  { city_name: 'Cape Town', name: 'Cape Point & Boulders Beach Penguins', description: 'Visit the African penguin colony and dramatic Cape Point.', category: 'nature', duration_hours: 6, avg_cost: 35, image_url: 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80', rating: 4.7 },
  { city_name: 'Cape Town', name: 'Stellenbosch Wine Tasting', description: 'Sample world-class wines in the beautiful Cape Winelands.', category: 'food', duration_hours: 5, avg_cost: 40, image_url: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=600&q=80', rating: 4.6 },

  // Rio de Janeiro
  { city_name: 'Rio de Janeiro', name: 'Christ the Redeemer', description: 'Take the cog train to the iconic statue atop Corcovado mountain.', category: 'sightseeing', duration_hours: 3, avg_cost: 22, image_url: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=600&q=80', rating: 4.9 },
  { city_name: 'Rio de Janeiro', name: 'Copacabana Beach Day', description: 'Relax on the legendary crescent-shaped beach with caipirinha in hand.', category: 'relaxation', duration_hours: 4, avg_cost: 10, image_url: 'https://images.unsplash.com/photo-1516306580123-e6e52b1b7b5f?w=600&q=80', rating: 4.5 },
  { city_name: 'Rio de Janeiro', name: 'Sugarloaf Mountain Gondola', description: 'Cable car ride for stunning sunset views over Guanabara Bay.', category: 'sightseeing', duration_hours: 2, avg_cost: 25, image_url: 'https://images.unsplash.com/photo-1544989164-31dc3291c65c?w=600&q=80', rating: 4.7 },

  // Singapore
  { city_name: 'Singapore', name: 'Gardens by the Bay', description: 'Walk among supertrees and through the Cloud Forest dome.', category: 'nature', duration_hours: 3, avg_cost: 28, image_url: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600&q=80', rating: 4.8 },
  { city_name: 'Singapore', name: 'Hawker Centre Food Tour', description: 'Taste Michelin-starred street food at Maxwell or Lau Pa Sat.', category: 'food', duration_hours: 2, avg_cost: 15, image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', rating: 4.7 },
  { city_name: 'Singapore', name: 'Marina Bay Sands SkyPark', description: 'Take in the iconic infinity pool view (guests) or observation deck.', category: 'sightseeing', duration_hours: 1.5, avg_cost: 23, image_url: 'https://images.unsplash.com/photo-1496939376851-89342e90adcd?w=600&q=80', rating: 4.5 },

  // Sydney
  { city_name: 'Sydney', name: 'Sydney Opera House Tour', description: 'Guided backstage tour of Australia\'s most famous performing arts venue.', category: 'culture', duration_hours: 1.5, avg_cost: 40, image_url: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&q=80', rating: 4.7 },
  { city_name: 'Sydney', name: 'Bondi to Coogee Coastal Walk', description: 'Scenic 6km cliff walk connecting iconic Sydney beaches.', category: 'nature', duration_hours: 2.5, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1523428096881-5bd6e1043b6c?w=600&q=80', rating: 4.8 },
  { city_name: 'Sydney', name: 'Harbour Bridge Climb', description: 'Scale the arches of the Sydney Harbour Bridge for epic views.', category: 'adventure', duration_hours: 3.5, avg_cost: 180, image_url: 'https://images.unsplash.com/photo-1524820197278-540916411e20?w=600&q=80', rating: 4.6 },

  // Marrakech
  { city_name: 'Marrakech', name: 'Jemaa el-Fnaa Night Market', description: 'Experience the world\'s most vibrant night market with storytellers and food stalls.', category: 'nightlife', duration_hours: 3, avg_cost: 10, image_url: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=600&q=80', rating: 4.6 },
  { city_name: 'Marrakech', name: 'Moroccan Cooking Class', description: 'Learn to cook tagine and couscous in a traditional riad.', category: 'food', duration_hours: 4, avg_cost: 35, image_url: 'https://images.unsplash.com/photo-1541518763-a43db8cd4dbb?w=600&q=80', rating: 4.8 },
  { city_name: 'Marrakech', name: 'Souk Shopping Tour', description: 'Navigate the maze-like markets for spices, leather, and ceramics.', category: 'shopping', duration_hours: 3, avg_cost: 0, image_url: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=600&q=80', rating: 4.4 },
];
